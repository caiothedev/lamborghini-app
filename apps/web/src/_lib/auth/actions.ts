"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { recordAudit } from "@/_lib/audit"
import { AUTHENTICATED_HOME_ROUTE, CALLBACK_PARAM, LOGIN_ROUTE, sanitizeCallbackUrl } from "@/_lib/routes"
import {
    PASSWORD_RESET_NOTICE_PARAM,
    RESET_TOKEN_PARAM,
    TWO_FACTOR_CHALLENGE_COOKIE,
    TWO_FACTOR_CHALLENGE_DURATION_MS,
    TWO_FACTOR_ROUTE,
} from "./constants"
import { readText, type AuthFormState } from "./form-state"
import { requestPasswordReset, resetPassword as applyPasswordReset } from "./password-reset"
import { authenticate, createAccount } from "./service"
import { createSession, destroyCurrentSession } from "./session"
import { completeTwoFactorChallenge, createTwoFactorChallenge, type TwoFactorFormState } from "./two-factor"

async function startSession(userId: string) {
    const session = await createSession(userId)
    await recordAudit({
        action: "LOGIN",
        category: "AUTHENTICATION",
        userId,
        entity: "Session",
        entityId: session.id,
    })
}

export async function login(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
    const result = await authenticate({
        email: readText(formData, "email"),
        password: readText(formData, "password"),
    })

    if (!result.ok) {
        return result.error
    }

    const callbackUrl = sanitizeCallbackUrl(readText(formData, CALLBACK_PARAM))

    // Com 2FA a sessão só é criada depois do código, até lá o navegador guarda apenas o desafio
    if (result.twoFactorEnabled) {
        const challenge = await createTwoFactorChallenge(result.userId, "web")
        const cookieStore = await cookies()
        cookieStore.set(TWO_FACTOR_CHALLENGE_COOKIE, challenge.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: TWO_FACTOR_CHALLENGE_DURATION_MS / 1000,
        })
        redirect(`${TWO_FACTOR_ROUTE}?${new URLSearchParams({ [CALLBACK_PARAM]: callbackUrl }).toString()}`)
    }

    await startSession(result.userId)

    redirect(callbackUrl)
}

export async function verifyTwoFactorLogin(
    _previous: TwoFactorFormState,
    formData: FormData,
): Promise<TwoFactorFormState> {
    const cookieStore = await cookies()
    const result = await completeTwoFactorChallenge(cookieStore.get(TWO_FACTOR_CHALLENGE_COOKIE)?.value, {
        code: readText(formData, "code"),
    })

    if (!result.ok) {
        if (result.expired) {
            cookieStore.delete(TWO_FACTOR_CHALLENGE_COOKIE)
        }
        return result.error
    }

    cookieStore.delete(TWO_FACTOR_CHALLENGE_COOKIE)
    await startSession(result.userId)

    redirect(sanitizeCallbackUrl(readText(formData, CALLBACK_PARAM)))
}

export async function register(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
    const result = await createAccount({
        name: readText(formData, "name"),
        email: readText(formData, "email"),
        password: readText(formData, "password"),
        confirmPassword: readText(formData, "confirmPassword"),
    })

    if (!result.ok) {
        return result.error
    }

    await startSession(result.userId)

    redirect(AUTHENTICATED_HOME_ROUTE)
}

export async function logout() {
    const session = await destroyCurrentSession()

    if (session) {
        await recordAudit({
            action: "LOGOUT",
            category: "AUTHENTICATION",
            userId: session.userId,
            entity: "Session",
            entityId: session.id,
        })
    }

    redirect("/")
}

export async function forgotPassword(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
    return requestPasswordReset({ email: readText(formData, "email") })
}

export async function resetPassword(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
    const result = await applyPasswordReset({
        token: readText(formData, RESET_TOKEN_PARAM),
        password: readText(formData, "password"),
        confirmPassword: readText(formData, "confirmPassword"),
    })

    if (!result.ok) {
        return result.error
    }

    redirect(`${LOGIN_ROUTE}?${PASSWORD_RESET_NOTICE_PARAM}=1`)
}
