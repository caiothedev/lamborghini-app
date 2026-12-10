// Dados de demonstração para o ambiente de desenvolvimento, pode rodar várias vezes sem duplicar registros
import { PrismaClient, type EventCategory } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

const DAY_MS = 1000 * 60 * 60 * 24

// Os textos abaixo são conteúdo cadastrado no banco, não fazem parte da interface
const dealerships = [
    {
        slug: "lamborghini-sao-paulo",
        name: "Lamborghini São Paulo",
        street: "Av. Europa, 158",
        city: "São Paulo",
        state: "SP",
        country: "BR",
        zipCode: "01449-000",
        phone: "+55 11 3500-0000",
        email: "saopaulo@dealer.example",
        timeZone: "America/Sao_Paulo",
        latitude: -23.5781,
        longitude: -46.6797,
    },
    {
        slug: "lamborghini-rio-de-janeiro",
        name: "Lamborghini Rio de Janeiro",
        street: "Av. das Américas, 4200",
        city: "Rio de Janeiro",
        state: "RJ",
        country: "BR",
        zipCode: "22640-102",
        phone: "+55 21 3500-0000",
        email: "rio@dealer.example",
        timeZone: "America/Sao_Paulo",
        latitude: -23.0004,
        longitude: -43.3659,
    },
    {
        slug: "lamborghini-miami",
        name: "Lamborghini Miami",
        street: "1001 Biscayne Blvd",
        city: "Miami",
        state: "FL",
        country: "US",
        zipCode: "33132",
        phone: "+1 305 000 0000",
        email: "miami@dealer.example",
        timeZone: "America/New_York",
        latitude: 25.7839,
        longitude: -80.1887,
    },
    {
        slug: "lamborghini-beverly-hills",
        name: "Lamborghini Beverly Hills",
        street: "8730 Wilshire Blvd",
        city: "Beverly Hills",
        state: "CA",
        country: "US",
        zipCode: "90211",
        phone: "+1 310 000 0000",
        email: "beverlyhills@dealer.example",
        timeZone: "America/Los_Angeles",
        latitude: 34.0669,
        longitude: -118.3838,
    },
    {
        slug: "lamborghini-milano",
        name: "Lamborghini Milano",
        street: "Via Gattamelata, 41",
        city: "Milano",
        state: "MI",
        country: "IT",
        zipCode: "20149",
        phone: "+39 02 0000 0000",
        email: "milano@dealer.example",
        timeZone: "Europe/Rome",
        latitude: 45.4842,
        longitude: 9.1478,
    },
    {
        slug: "lamborghini-bologna",
        name: "Lamborghini Bologna",
        street: "Via Modena, 12",
        city: "Sant'Agata Bolognese",
        state: "BO",
        country: "IT",
        zipCode: "40019",
        phone: "+39 051 000 0000",
        email: "bologna@dealer.example",
        timeZone: "Europe/Rome",
        latitude: 44.6593,
        longitude: 11.1301,
    },
    {
        slug: "lamborghini-london",
        name: "Lamborghini London",
        street: "1 Park Lane",
        city: "London",
        state: null,
        country: "GB",
        zipCode: "W1K 1AA",
        phone: "+44 20 0000 0000",
        email: "london@dealer.example",
        timeZone: "Europe/London",
        latitude: 51.5074,
        longitude: -0.1527,
    },
    {
        slug: "lamborghini-dubai",
        name: "Lamborghini Dubai",
        street: "Sheikh Zayed Road",
        city: "Dubai",
        state: null,
        country: "AE",
        zipCode: null,
        phone: "+971 4 000 0000",
        email: "dubai@dealer.example",
        timeZone: "Asia/Dubai",
        latitude: 25.2048,
        longitude: 55.2708,
    },
]

interface EventSeed {
    slug: string
    title: string
    summary: string
    description: string
    category: EventCategory
    location: string
    startsInDays: number
    durationHours: number
    dealershipSlug?: string
}

const events: EventSeed[] = [
    {
        slug: "temerario-launch-sao-paulo",
        title: "Lançamento Temerario",
        summary: "Conheça de perto o novo Temerario em uma noite exclusiva.",
        description:
            "Uma apresentação reservada do Temerario com a equipe técnica da marca, test drive estático e configuração assistida.",
        category: "LAUNCH",
        location: "Lamborghini São Paulo",
        startsInDays: 14,
        durationHours: 4,
        dealershipSlug: "lamborghini-sao-paulo",
    },
    {
        slug: "esperienza-interlagos",
        title: "Esperienza Interlagos",
        summary: "Um dia de pista com instrutores oficiais.",
        description:
            "Sessões de pilotagem guiada no Autódromo de Interlagos com instrutores da Lamborghini Squadra Corse.",
        category: "TRACK",
        location: "Autódromo de Interlagos, São Paulo",
        startsInDays: 30,
        durationHours: 8,
    },
    {
        slug: "museum-night-bologna",
        title: "Noite no Museu",
        summary: "Visita guiada ao acervo histórico em Sant'Agata Bolognese.",
        description:
            "Um percurso pelos modelos que marcaram a história da marca, com a presença de curadores do museu.",
        category: "EXHIBITION",
        location: "Museu Lamborghini, Sant'Agata Bolognese",
        startsInDays: 45,
        durationHours: 3,
        dealershipSlug: "lamborghini-bologna",
    },
    {
        slug: "urus-off-road-experience",
        title: "Urus Off Road Experience",
        summary: "Descubra todos os modos de condução do Urus fora do asfalto.",
        description: "Um circuito off road preparado para explorar os modos Terra, Sabbia e Neve do Urus SE.",
        category: "EXPERIENCE",
        location: "Dubai Desert Conservation Reserve",
        startsInDays: 60,
        durationHours: 6,
        dealershipSlug: "lamborghini-dubai",
    },
]

const DEMO_EMAIL = "demo@lamborghini.dev"
const DEMO_PASSWORD = "Lamborghini2026"

async function main() {
    for (const dealership of dealerships) {
        await prisma.dealership.upsert({ where: { slug: dealership.slug }, update: dealership, create: dealership })
    }

    const now = Date.now()
    for (const { startsInDays, durationHours, dealershipSlug, ...event } of events) {
        const startsAt = new Date(now + startsInDays * DAY_MS)
        const endsAt = new Date(startsAt.getTime() + durationHours * 60 * 60 * 1000)
        const dealership = dealershipSlug
            ? await prisma.dealership.findUnique({ where: { slug: dealershipSlug }, select: { id: true } })
            : null
        const data = { ...event, startsAt, endsAt, dealershipId: dealership?.id ?? null }
        await prisma.event.upsert({ where: { slug: event.slug }, update: data, create: data })
    }

    const user = await prisma.user.upsert({
        where: { email: DEMO_EMAIL },
        update: {},
        create: {
            name: "Ferruccio Demo",
            email: DEMO_EMAIL,
            password: await bcrypt.hash(DEMO_PASSWORD, 12),
            emailVerified: new Date(),
        },
        select: { id: true },
    })

    const saoPaulo = dealerships[0]!
    const vehicles = [
        {
            vin: "ZHWUT4ZF0RLA00001",
            modelSlug: "revuelto",
            nickname: "Revuelto",
            year: 2025,
            color: "Arancio Apodis",
            plate: "LMB2E25",
            mileageKm: 8420,
            lastServiceAt: new Date(now - 200 * DAY_MS),
            nextServiceDueAt: new Date(now + 20 * DAY_MS),
            latitude: saoPaulo.latitude,
            longitude: saoPaulo.longitude,
            locationUpdatedAt: new Date(now),
        },
        {
            vin: "ZPBUB3ZL0RLA00002",
            modelSlug: "urus-se",
            nickname: "Urus",
            year: 2024,
            color: "Nero Noctis",
            plate: "URS4E24",
            mileageKm: 21650,
            lastServiceAt: new Date(now - 90 * DAY_MS),
            nextServiceDueAt: new Date(now + 120 * DAY_MS),
            latitude: -23.5614,
            longitude: -46.6559,
            locationUpdatedAt: new Date(now),
        },
    ]

    for (const vehicle of vehicles) {
        await prisma.vehicle.upsert({
            where: { vin: vehicle.vin },
            update: { ...vehicle, userId: user.id },
            create: { ...vehicle, userId: user.id },
        })
    }

    console.info(`Seed completed. Demo account: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`)
}

main()
    .catch((error) => {
        console.error(error)
        process.exitCode = 1
    })
    .finally(() => prisma.$disconnect())
