import enUS from "./locales/en-US"
import ptBR from "./locales/pt-BR"
import type { Dictionary, TranslationKey, TranslationParams } from "./types"

export type { Dictionary, TranslationKey, TranslationParams } from "./types"

export const dictionaries = {
    "pt-BR": ptBR,
    "en-US": enUS,
} satisfies Record<string, Dictionary>

export type Locale = keyof typeof dictionaries

export const LOCALES = Object.keys(dictionaries) as Locale[]

export const DEFAULT_LOCALE: Locale = "pt-BR"

export function isLocale(value: string): value is Locale {
    return Object.hasOwn(dictionaries, value)
}

// Percorre o dicionário seguindo a chave no formato "secao.subsecao.chave"
function resolveKey(dictionary: Dictionary, key: string): string | undefined {
    let current: unknown = dictionary
    for (const segment of key.split(".")) {
        if (typeof current !== "object" || current === null) {
            return undefined
        }
        current = (current as Record<string, unknown>)[segment]
    }
    return typeof current === "string" ? current : undefined
}

// Substitui os marcadores {nome} pelos valores recebidos e mantém os que não foram informados
function interpolate(text: string, params?: TranslationParams) {
    if (!params) {
        return text
    }
    return text.replace(/\{(\w+)\}/g, (match, name: string) => {
        const value = params[name]
        return value === undefined ? match : String(value)
    })
}

export function translate(locale: Locale, key: TranslationKey, params?: TranslationParams) {
    // Usa o locale padrão como fallback e, em último caso, devolve a própria chave para facilitar o debug
    const text = resolveKey(dictionaries[locale], key) ?? resolveKey(dictionaries[DEFAULT_LOCALE], key) ?? key
    return interpolate(text, params)
}

export type Translator = (key: TranslationKey, params?: TranslationParams) => string

export function createTranslator(locale: Locale): Translator {
    return (key, params) => translate(locale, key, params)
}
