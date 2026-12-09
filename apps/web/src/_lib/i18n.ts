import { DEFAULT_LOCALE, createTranslator } from "@lamborghini/translations"

// Enquanto não há troca de idioma no site, todas as telas usam o locale padrão
export const locale = DEFAULT_LOCALE

export const t = createTranslator(locale)

const numberFormatter = new Intl.NumberFormat(locale)

// Formata números com o separador decimal e de milhar do locale atual
export function formatNumber(value: number) {
    return numberFormatter.format(value)
}

// Data e hora por extenso no fuso informado, usado para mostrar o horário local da concessionária
export function formatDateTime(date: Date | string, timeZone?: string) {
    return new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "short", timeZone }).format(new Date(date))
}

export function formatDate(date: Date | string, timeZone?: string) {
    return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone }).format(new Date(date))
}
