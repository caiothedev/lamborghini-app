"use server"

import { redirect } from "next/navigation"
import { recordAudit } from "@/_lib/audit"
import { AUTHENTICATED_HOME_ROUTE, CALLBACK_PARAM, LOGIN_ROUTE, sanitizeCallbackUrl } from "@/_lib/routes"
import { PASSWORD_RESET_NOTICE_PARAM, RESET_TOKEN_PARAM } from "./constants"
import { readText, type AuthFormState } from "./form-state"
import { requestPasswordReset, resetPassword as applyPasswordReset } from "./password-reset"
import { authenticate, createAccount } from "./service"
import { createSession, destroyCurrentSession } from "./session"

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
