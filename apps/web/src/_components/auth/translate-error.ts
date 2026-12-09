import type { TranslationKey } from "@lamborghini/translations"
import { getValidationParams } from "@lamborghini/validators"
import { t } from "@/_lib/i18n"

// Traduz a chave de erro já preenchendo os limites das mensagens de validação
export function translateError(key: TranslationKey | undefined) {
    return key ? t(key, getValidationParams(key)) : undefined
}
