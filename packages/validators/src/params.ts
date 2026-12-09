import type { TranslationParams } from "@lamborghini/translations"
import { APPOINTMENT_NOTES_MAX_LENGTH } from "./appointment"
import { NAME_MAX_LENGTH, NAME_MIN_LENGTH, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "./auth"
import { validationMessages as messages, type ValidationMessage } from "./messages"

// Valores usados nos marcadores {min} e {max} das mensagens de validação
const validationParams: Partial<Record<ValidationMessage, TranslationParams>> = {
    [messages.nameTooShort]: { min: NAME_MIN_LENGTH },
    [messages.nameTooLong]: { max: NAME_MAX_LENGTH },
    [messages.passwordTooShort]: { min: PASSWORD_MIN_LENGTH },
    [messages.passwordTooLong]: { max: PASSWORD_MAX_LENGTH },
    [messages.notesTooLong]: { max: APPOINTMENT_NOTES_MAX_LENGTH },
}

// Recebe qualquer chave de erro e devolve os parâmetros quando ela for uma mensagem de validação conhecida
export function getValidationParams(key: string): TranslationParams | undefined {
    return Object.hasOwn(validationParams, key) ? validationParams[key as ValidationMessage] : undefined
}
