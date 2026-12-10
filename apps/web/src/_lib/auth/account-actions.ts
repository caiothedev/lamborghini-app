"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import type { FormState } from "@/_lib/form-state"
import { readText } from "./form-state"
import { sendEmailVerification, verifyEmail as consumeVerificationToken } from "./email-verification"
import { VERIFY_EMAIL_ROUTE, VERIFY_STATUS_PARAM, VERIFY_STATUS_SUCCESS, VERIFY_TOKEN_PARAM } from "./constants"
import { requireSession } from "./session"
import {
    cancelTwoFactorSetup,
    confirmTwoFactorSetup,
    disableTwoFactor,
    startTwoFactorSetup,
    type TwoFactorFormState,
} from "./two-factor"

const PROFILE_ROUTE = "/home/profile"

export async function resendEmailVerification(): Promise<FormState> {
    const session = await requireSession()
    const result = await sendEmailVerification(session.user.id)

    if (result === "too-soon") {
        return { formError: "profile.verificationTooSoon" }
    }
    if (result === "already-verified") {
        revalidatePath(PROFILE_ROUTE)
        return { formSuccess: "profile.emailVerified" }
    }
    return { formSuccess: "profile.verificationSent" }
}

export async function confirmEmail(_previous: FormState, formData: FormData): Promise<FormState> {
    const verified = await consumeVerificationToken(readText(formData, VERIFY_TOKEN_PARAM))
    if (!verified) {
        return { formError: "emailVerification.invalidDescription" }
    }
    revalidatePath(PROFILE_ROUTE)
    // Redireciona para um estado de sucesso, a mesma URL com o token já consumido mostraria o link como inválido
    redirect(`${VERIFY_EMAIL_ROUTE}?${VERIFY_STATUS_PARAM}=${VERIFY_STATUS_SUCCESS}`)
}

export async function beginTwoFactorSetup() {
    const session = await requireSession()
    await startTwoFactorSetup(session.user.id)
    revalidatePath(PROFILE_ROUTE)
}

export async function abortTwoFactorSetup() {
    const session = await requireSession()
    await cancelTwoFactorSetup(session.user.id)
    revalidatePath(PROFILE_ROUTE)
}

export async function completeTwoFactorSetup(
    _previous: TwoFactorFormState,
    formData: FormData,
): Promise<TwoFactorFormState> {
    const session = await requireSession()
    // A página não é revalidada aqui, os códigos de recuperação precisam continuar visíveis no estado do formulário
    return confirmTwoFactorSetup(session.user.id, { code: readText(formData, "code") })
}

export async function turnOffTwoFactor(_previous: TwoFactorFormState, formData: FormData): Promise<TwoFactorFormState> {
    const session = await requireSession()
    const result = await disableTwoFactor(session.user.id, {
        password: readText(formData, "password"),
        code: readText(formData, "code"),
    })
    if (result.formSuccess) {
        revalidatePath(PROFILE_ROUTE)
    }
    return result
}
