import type { TranslationKey } from "@lamborghini/translations"

export type AuthField = "name" | "email" | "password" | "confirmPassword"

export interface AuthFormState {
    // Cada erro é uma chave de tradução, quem exibe traduz com o locale da tela
    fieldErrors?: Partial<Record<AuthField, TranslationKey>>
    formError?: TranslationKey
    // Mensagem de sucesso exibida no lugar do formulário
    formSuccess?: TranslationKey
    // Valores devolvidos para o formulário não perder o que foi digitado, senhas nunca voltam
    values?: Partial<Record<"name" | "email", string>>
}

interface ValidationIssue {
    path: PropertyKey[]
    message: string
}

const AUTH_FIELDS: readonly AuthField[] = ["name", "email", "password", "confirmPassword"]

function isAuthField(value: PropertyKey | undefined): value is AuthField {
    return typeof value === "string" && (AUTH_FIELDS as readonly string[]).includes(value)
}

// Mantém apenas o primeiro erro de cada campo para exibir uma mensagem por vez
export function toFieldErrors(issues: readonly ValidationIssue[]): AuthFormState["fieldErrors"] {
    const errors: Partial<Record<AuthField, TranslationKey>> = {}
    for (const issue of issues) {
        const field = issue.path[0]
        if (isAuthField(field) && !errors[field]) {
            errors[field] = issue.message as TranslationKey
        }
    }
    return errors
}

// Lê um campo de texto do FormData ignorando arquivos
export function readText(formData: FormData, key: string) {
    const value = formData.get(key)
    return typeof value === "string" ? value : undefined
}
