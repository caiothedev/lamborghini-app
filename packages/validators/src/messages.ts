import type { TranslationKey } from "@lamborghini/translations"

// As mensagens de erro dos schemas são chaves de tradução, quem exibe o erro traduz com o locale da tela
export const validationMessages = {
    required: "validation.required",
    emailInvalid: "validation.email.invalid",
    nameTooShort: "validation.name.tooShort",
    nameTooLong: "validation.name.tooLong",
    passwordTooShort: "validation.password.tooShort",
    passwordTooLong: "validation.password.tooLong",
    passwordUppercase: "validation.password.uppercase",
    passwordLowercase: "validation.password.lowercase",
    passwordNumber: "validation.password.number",
    passwordMismatch: "validation.password.mismatch",
    dateInvalid: "validation.date.invalid",
    timeInvalid: "validation.time.invalid",
    notesTooLong: "validation.notes.tooLong",
    totpInvalid: "validation.totp.invalid",
} as const satisfies Record<string, TranslationKey>

export type ValidationMessage = (typeof validationMessages)[keyof typeof validationMessages]
