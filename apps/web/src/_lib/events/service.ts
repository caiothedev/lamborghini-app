import { prisma } from "@/_lib/prisma"

export const eventSelect = {
    id: true,
    slug: true,
    title: true,
    summary: true,
    description: true,
    category: true,
    location: true,
    startsAt: true,
    endsAt: true,
    imageUrl: true,
    dealership: { select: { id: true, name: true, city: true, country: true } },
} as const

// Eventos que ainda não terminaram, do mais próximo para o mais distante
export function listUpcomingEvents(now = new Date()) {
    return prisma.event.findMany({
        where: { endsAt: { gte: now } },
        select: eventSelect,
        orderBy: { startsAt: "asc" },
    })
}

// Aceita o id ou o slug, o app usa o id e links públicos usam o slug
export function getEvent(idOrSlug: string) {
    return prisma.event.findFirst({
        where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
        select: eventSelect,
    })
}
