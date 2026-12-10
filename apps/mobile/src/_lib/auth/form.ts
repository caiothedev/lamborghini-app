import type { TranslationKey } from "@lamborghini/translations"
import { ApiError } from "@/_lib/api"

export type AuthField = "name" | "email" | "password" | "confirmPassword"  | "code"

export interface FormErrors {
    fieldErrors: Partial<Record<AuthField, TranslationKey>>
    formError?: TranslationKey
}

export const NO_ERRORS: FormErrors = { fieldErrors: {} }

interface ValidationIssue {
    path: PropertyKey[]
    message: string
}

const AUTH_FIELDS: readonly string[] = ["name", "email", "password", "confirmPassword", "code"]

function isAuthField(value: unknown): value is AuthField {
    return typeof value === "string" && AUTH_FIELDS.includes(value)
}

// Mantém apenas o primeiro erro de cada campo para exibir uma mensagem por vez
export function issuesToErrors(issues: readonly ValidationIssue[]): FormErrors {
    const fieldErrors: FormErrors["fieldErrors"] = {}
    for (const issue of issues) {
        const field = issue.path[0]
        if (isAuthField(field) && !fieldErrors[field]) {
            fieldErrors[field] = issue.message as TranslationKey
        }
    }
    return { fieldErrors }
}

// Converte a resposta da API em erros de formulário, qualquer falha desconhecida vira uma mensagem genérica
export function requestErrorToErrors(error: unknown): FormErrors {
    if (!(error instanceof ApiError)) {
        return { fieldErrors: {}, formError: "auth.errors.unexpected" }
    }

    const fieldErrors: FormErrors["fieldErrors"] = {}
    for (const [field, key] of Object.entries(error.body.fieldErrors ?? {})) {
        if (isAuthField(field) && key) {
            fieldErrors[field] = key
        }
    }

    const hasFieldErrors = Object.keys(fieldErrors).length > 0
    return { fieldErrors, formError: error.body.formError ?? (hasFieldErrors ? undefined : "auth.errors.unexpected") }
}
