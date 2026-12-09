import { DEFAULT_LOCALE, createTranslator, type TranslationKey } from "@lamborghini/translations"
import { getValidationParams } from "@lamborghini/validators"

// Enquanto não há troca de idioma no app, todas as telas usam o locale padrão
export const locale = DEFAULT_LOCALE

export const t = createTranslator(locale)

// Traduz a chave de erro já preenchendo os limites das mensagens de validação
export function translateError(key: TranslationKey | undefined) {
    return key ? t(key, getValidationParams(key)) : undefined
}
