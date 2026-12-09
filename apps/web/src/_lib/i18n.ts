import { DEFAULT_LOCALE, createTranslator } from "@lamborghini/translations"

// Enquanto não há troca de idioma no site, todas as telas usam o locale padrão
export const locale = DEFAULT_LOCALE

export const t = createTranslator(locale)

const numberFormatter = new Intl.NumberFormat(locale)

// Formata números com o separador decimal e de milhar do locale atual
export function formatNumber(value: number) {
    return numberFormatter.format(value)
}
