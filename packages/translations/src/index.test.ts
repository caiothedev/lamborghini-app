import { describe, expect, it } from "vitest"
import { DEFAULT_LOCALE, LOCALES, createTranslator, dictionaries, isLocale, translate, type TranslationKey } from "."

// Lista todas as chaves de um dicionário no formato "secao.chave"
function collectKeys(value: unknown, prefix = ""): string[] {
    if (typeof value !== "object" || value === null) {
        return [prefix]
    }
    return Object.entries(value).flatMap(([key, child]) => collectKeys(child, prefix ? `${prefix}.${key}` : key))
}

describe("locales", () => {
    const referenceKeys = collectKeys(dictionaries[DEFAULT_LOCALE]).sort()

    it.each(LOCALES)("%s has exactly the same keys as the default locale", (locale) => {
        expect(collectKeys(dictionaries[locale]).sort()).toEqual(referenceKeys)
    })

    it.each(LOCALES)("%s has no empty texts", (locale) => {
        for (const key of collectKeys(dictionaries[locale])) {
            expect(translate(locale, key as TranslationKey).trim(), key).not.toBe("")
        }
    })

    it.each(LOCALES)("%s keeps the same placeholders as the default locale", (locale) => {
        const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()
        for (const key of referenceKeys) {
            const typedKey = key as TranslationKey
            expect(placeholders(translate(locale, typedKey)), key).toEqual(
                placeholders(translate(DEFAULT_LOCALE, typedKey)),
            )
        }
    })
})

describe("createTranslator", () => {
    it("returns the text for the given locale", () => {
        expect(createTranslator("pt-BR")("header.search")).toBe("Pesquisar")
        expect(createTranslator("en-US")("header.search")).toBe("Search")
    })

    it("replaces placeholders with the given params", () => {
        const t = createTranslator("en-US")
        expect(t("validation.password.tooShort", { min: 8 })).toBe("Password must be at least 8 characters long")
    })

    it("keeps placeholders that were not provided", () => {
        const t = createTranslator("en-US")
        expect(t("validation.password.tooShort")).toBe("Password must be at least {min} characters long")
    })

    it("returns the key itself when it does not exist", () => {
        const t = createTranslator("en-US")
        expect(t("missing.key" as TranslationKey)).toBe("missing.key")
    })
})

describe("isLocale", () => {
    it("accepts supported locales", () => {
        expect(isLocale("pt-BR")).toBe(true)
        expect(isLocale("en-US")).toBe(true)
    })

    it("rejects unsupported values", () => {
        expect(isLocale("xx-XX")).toBe(false)
        expect(isLocale("toString")).toBe(false)
    })
})
