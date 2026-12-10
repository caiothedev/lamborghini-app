import type { Dealership } from "@prisma/client"
import { prisma } from "@/_lib/prisma"
import { normalizeSearchText } from "@/_lib/search-text"

export const publicDealershipSelect = {
    id: true,
    slug: true,
    name: true,
    street: true,
    city: true,
    state: true,
    country: true,
    zipCode: true,
    phone: true,
    email: true,
    timeZone: true,
    latitude: true,
    longitude: true,
    offersService: true,
    serviceOpensAt: true,
    serviceClosesAt: true,
} as const

export type PublicDealership = Pick<Dealership, keyof typeof publicDealershipSelect>

export interface Coordinates {
    latitude: number
    longitude: number
}

const EARTH_RADIUS_KM = 6371

// Distância em linha reta entre dois pontos pela fórmula de haversine
export function distanceInKm(from: Coordinates, to: Coordinates) {
    const toRadians = (value: number) => (value * Math.PI) / 180
    const deltaLatitude = toRadians(to.latitude - from.latitude)
    const deltaLongitude = toRadians(to.longitude - from.longitude)
    const a =
        Math.sin(deltaLatitude / 2) ** 2 +
        Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(deltaLongitude / 2) ** 2
    return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))
}

export function isValidCoordinates(value: Partial<Coordinates>): value is Coordinates {
    const { latitude, longitude } = value
    return (
        typeof latitude === "number" &&
        typeof longitude === "number" &&
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        Math.abs(latitude) <= 90 &&
        Math.abs(longitude) <= 180
    )
}

export function matchesDealership(dealership: PublicDealership, query: string) {
    const needle = normalizeSearchText(query)
    if (!needle) {
        return true
    }
    const haystack = normalizeSearchText(
        [dealership.name, dealership.city, dealership.state, dealership.country].filter(Boolean).join(" "),
    )
    return haystack.includes(needle)
}

interface ListDealershipsOptions {
    query?: string
    near?: Coordinates
    onlyService?: boolean
}

export type DealershipWithDistance = PublicDealership & { distanceKm: number | null }

// A rede tem poucas dezenas de lojas, filtrar em memória permite busca sem acentos e ordenação por distância
export async function listDealerships({ query, near, onlyService }: ListDealershipsOptions = {}) {
    const dealerships = await prisma.dealership.findMany({
        where: onlyService ? { offersService: true } : undefined,
        select: publicDealershipSelect,
        orderBy: { name: "asc" },
    })

    const filtered: DealershipWithDistance[] = dealerships
        .filter((dealership) => !query || matchesDealership(dealership, query))
        .map((dealership) => ({ ...dealership, distanceKm: near ? distanceInKm(near, dealership) : null }))

    if (near) {
        filtered.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0))
    }

    return filtered
}

export function getDealership(id: string) {
    return prisma.dealership.findUnique({ where: { id }, select: publicDealershipSelect })
}
