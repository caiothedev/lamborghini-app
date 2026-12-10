import { FAMILIES, MODELS, type VehicleModel } from "@lamborghini/catalog"
import type { TranslationKey } from "@lamborghini/translations"
import { listDealerships } from "@/_lib/dealerships/service"
import { t } from "@/_lib/i18n"
import { configuratorRoute } from "@/_lib/routes"
import { normalizeSearchText } from "@/_lib/search-text"

export const SEARCH_PARAM = "q"
export const SEARCH_MAX_LENGTH = 100

export interface SearchPage {
    id: string
    href: string
    titleKey: TranslationKey
    descriptionKey: TranslationKey
}

// Páginas encontradas pela busca, as seis primeiras também aparecem como atalhos quando não há termo
export const SEARCH_PAGES: readonly SearchPage[] = [
    {
        id: "models",
        href: "/models",
        titleKey: "search.pages.models.title",
        descriptionKey: "search.pages.models.description",
    },
    {
        id: "dealerships",
        href: "/dealerships",
        titleKey: "search.pages.dealerships.title",
        descriptionKey: "search.pages.dealerships.description",
    },
    {
        id: "museum",
        href: "/museum",
        titleKey: "search.pages.museum.title",
        descriptionKey: "search.pages.museum.description",
    },
    {
        id: "configure",
        href: "/#configure-your",
        titleKey: "search.pages.configure.title",
        descriptionKey: "search.pages.configure.description",
    },
    {
        id: "appointments",
        href: "/home/appointments/new",
        titleKey: "search.pages.appointments.title",
        descriptionKey: "search.pages.appointments.description",
    },
    {
        id: "support",
        href: "/support",
        titleKey: "search.pages.support.title",
        descriptionKey: "search.pages.support.description",
    },
    {
        id: "garage",
        href: "/home/garage",
        titleKey: "search.pages.garage.title",
        descriptionKey: "search.pages.garage.description",
    },
    {
        id: "profile",
        href: "/home/profile",
        titleKey: "search.pages.profile.title",
        descriptionKey: "search.pages.profile.description",
    },
    {
        id: "terms",
        href: "/terms",
        titleKey: "search.pages.terms.title",
        descriptionKey: "search.pages.terms.description",
    },
    {
        id: "contact",
        href: "/contact-us",
        titleKey: "search.pages.contact.title",
        descriptionKey: "search.pages.contact.description",
    },
]

export const SEARCH_SHORTCUTS = SEARCH_PAGES.slice(0, 6)

export interface ModelResult {
    model: VehicleModel
    familyName: string
    href: string
}

// Limpa o termo vindo da URL, termos muito longos são cortados
export function sanitizeQuery(value: string | string[] | undefined) {
    const raw = Array.isArray(value) ? value[0] : value
    return (raw ?? "").trim().slice(0, SEARCH_MAX_LENGTH)
}

// Todas as palavras do termo precisam aparecer no texto, em qualquer ordem
function matches(text: string, query: string) {
    const haystack = normalizeSearchText(text)
    return normalizeSearchText(query)
        .split(" ")
        .every((word) => haystack.includes(word))
}

export function searchModels(query: string): ModelResult[] {
    return MODELS.flatMap((model) => {
        const familyName = FAMILIES.find((family) => family.slug === model.family)?.name ?? model.family
        return matches(`${model.name} ${familyName}`, query)
            ? [{ model, familyName, href: configuratorRoute(model.slug) }]
            : []
    })
}

export function searchPages(query: string) {
    return SEARCH_PAGES.filter((page) => matches(`${t(page.titleKey)} ${t(page.descriptionKey)}`, query))
}

export async function searchSite(query: string) {
    const dealerships = await listDealerships()
    return {
        models: searchModels(query),
        dealerships: dealerships.filter((dealership) =>
            matches(
                [dealership.name, dealership.city, dealership.state, dealership.country].filter(Boolean).join(" "),
                query,
            ),
        ),
        pages: searchPages(query),
    }
}
