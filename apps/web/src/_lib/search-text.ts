// Normaliza textos para comparação, ignora acentos, caixa e espaços extras
export function normalizeSearchText(value: string) {
    return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim()
}
