import type { TranslationKey } from "@lamborghini/translations"

export interface NavigationLink {
    href: string
    labelKey: TranslationKey
}

export interface NavigationGroup {
    titleKey: TranslationKey
    links: readonly NavigationLink[]
}

// Destinos principais do site, exibidos em destaque no menu
export const PRIMARY_NAVIGATION: readonly NavigationLink[] = [
    { href: "/models", labelKey: "menu.primary.models" },
    { href: "/dealerships", labelKey: "menu.primary.dealerships" },
    { href: "/museum", labelKey: "menu.primary.museum" },
]

// Grupos secundários, a área do cliente exige login e o proxy cuida do redirecionamento
export const SECONDARY_NAVIGATION: readonly NavigationGroup[] = [
    {
        titleKey: "menu.customerArea.title",
        links: [
            { href: "/home/dashboard", labelKey: "menu.customerArea.dashboard" },
            { href: "/home/garage", labelKey: "menu.customerArea.garage" },
            { href: "/home/appointments", labelKey: "menu.customerArea.appointments" },
            { href: "/home/profile", labelKey: "menu.customerArea.profile" },
        ],
    },
    {
        titleKey: "menu.help.title",
        links: [
            { href: "/search", labelKey: "menu.help.search" },
            { href: "/support", labelKey: "menu.help.support" },
            { href: "/terms", labelKey: "menu.help.terms" },
        ],
    },
]

// Considera ativo o link da página atual e das suas subpáginas
export function isActiveLink(pathname: string, href: string) {
    return pathname === href || pathname.startsWith(`${href}/`)
}

// O rodapé repete o menu, os destinos principais viram mais um grupo de links
export const FOOTER_NAVIGATION: readonly NavigationGroup[] = [
    { titleKey: "footer.discover", links: PRIMARY_NAVIGATION },
    ...SECONDARY_NAVIGATION,
]
