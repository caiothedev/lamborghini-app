import type { TranslationKey } from "@lamborghini/translations"

// Estado devolvido pelas server actions e pela API, cada mensagem é uma chave de tradução
export interface FormState<Field extends string = string> {
    fieldErrors?: Partial<Record<Field, TranslationKey>>
    formError?: TranslationKey
    formSuccess?: TranslationKey
}

interface ValidationIssue {
    path: PropertyKey[]
    message: string
}

// Mantém apenas o primeiro erro de cada campo conhecido para exibir uma mensagem por vez
export function issuesToFieldErrors<Field extends string>(
    issues: readonly ValidationIssue[],
    fields: readonly Field[],
): Partial<Record<Field, TranslationKey>> {
    const errors: Partial<Record<Field, TranslationKey>> = {}
    for (const issue of issues) {
        const field = issue.path[0]
        if (typeof field === "string" && (fields as readonly string[]).includes(field) && !errors[field as Field]) {
            errors[field as Field] = issue.message as TranslationKey
        }
    }
    return errors
}
