import { z } from "zod"
import { validationMessages as messages } from "./messages"

export const TOTP_DIGITS = 6

// Códigos de recuperação no formato XXXXX-XXXXX
export const RECOVERY_CODE_PATTERN = /^[A-Z0-9]{5}-[A-Z0-9]{5}$/

const TOTP_PATTERN = new RegExp(`^\\d{${TOTP_DIGITS}}$`)

// Remove espaços e hífens que o usuário digitar no código do aplicativo autenticador
export function normalizeTotpCode(value: string) {
    return value.replace(/[\s-]/g, "")
}

export function isTotpCode(value: string) {
    return TOTP_PATTERN.test(value)
}

export const totpCodeSchema = z
    .string({ error: messages.required })
    .transform(normalizeTotpCode)
    .pipe(z.string().min(1, { error: messages.required }).regex(TOTP_PATTERN, { error: messages.totpInvalid }))

// No login vale tanto o código do aplicativo quanto um código de recuperação
export const twoFactorLoginSchema = z.object({
    code: z
        .string({ error: messages.required })
        .trim()
        .toUpperCase()
        .min(1, { error: messages.required })
        .transform((value) => (RECOVERY_CODE_PATTERN.test(value) ? value : normalizeTotpCode(value)))
        .refine((value) => RECOVERY_CODE_PATTERN.test(value) || TOTP_PATTERN.test(value), {
            error: messages.totpInvalid,
        }),
})

export const twoFactorSetupSchema = z.object({
    code: totpCodeSchema,
})

export const twoFactorDisableSchema = z.object({
    password: z.string({ error: messages.required }).min(1, { error: messages.required }),
    code: totpCodeSchema,
})

export type TwoFactorLoginInput = z.input<typeof twoFactorLoginSchema>
