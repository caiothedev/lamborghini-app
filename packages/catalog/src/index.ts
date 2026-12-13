// Fonte única dos modelos exibidos no site e no app, os caminhos de imagem são relativos à pasta public do web

export const FAMILY_SLUGS = ["revuelto", "temerario", "urus"] as const

export type FamilySlug = (typeof FAMILY_SLUGS)[number]

export const MODEL_SLUGS = [
    "temerario-spyder",
    "temerario",
    "revuelto-sv",
    "revuelto",
    "urus-se-performante",
    "urus-se",
] as const

export type ModelSlug = (typeof MODEL_SLUGS)[number]

export interface ModelFamily {
    slug: FamilySlug
    name: string
    description: string
    images: {
        // Logotipo do nome da família em preto, pensado para fundos claros
        wordmark: string
        // Foto de destaque da família usada nas vitrines
        showcase: string
    }
}

export interface VehicleModel {
    slug: ModelSlug
    name: string
    family: FamilySlug
    description: string
    images: {
        // Foto lateral em fundo transparente usada no configurador
        configure: string
    }
}

const FAMILY_DESCRIPTIONS: Record<FamilySlug, string> = {
    revuelto: "O Revuelto é um carro esportivo híbrido que combina desempenho e eficiência.",
    temerario: "O Temerario é um carro esportivo que oferece uma experiência de condução emocionante.",
    urus: "O Urus é um SUV de luxo que combina poder e elegância.",
}

export const FAMILIES: readonly ModelFamily[] = FAMILY_SLUGS.map((slug) => ({
    slug,
    name: slug.charAt(0).toUpperCase() + slug.slice(1),
    description: FAMILY_DESCRIPTIONS[slug],
    images: {
        wordmark: `/models/wordmark/${slug}.png`,
        showcase: `/models/family/${slug}.webp`,
    },
}))

const MODEL_DEFINITIONS: readonly Omit<VehicleModel, "images">[] = [
    {
        slug: "temerario-spyder",
        name: "Temerario Spyder",
        family: "temerario",
        description: "",
    },
    {
        slug: "temerario",
        name: "Temerario",
        family: "temerario",
        description: "",
    },
    {
        slug: "revuelto-sv",
        name: "Revuelto SV",
        family: "revuelto",
        description: "",
    },
    {
        slug: "revuelto",
        name: "Revuelto",
        family: "revuelto",
        description: "",
    },
    {
        slug: "urus-se-performante",
        name: "Urus SE Performante",
        family: "urus",
        description: "",
    },
    {
        slug: "urus-se",
        name: "Urus SE",
        family: "urus",
        description: "",
    },
]

export const MODELS: readonly VehicleModel[] = MODEL_DEFINITIONS.map((model) => ({
    ...model,
    images: { configure: `/models/configure/${model.slug}.webp` },
}))

// Modelo em destaque no topo da página inicial
export const FEATURED_MODEL_SLUG: ModelSlug = "temerario-spyder"

export function isFamilySlug(value: string): value is FamilySlug {
    return (FAMILY_SLUGS as readonly string[]).includes(value)
}

export function isModelSlug(value: string): value is ModelSlug {
    return (MODEL_SLUGS as readonly string[]).includes(value)
}

export function getFamily(slug: FamilySlug): ModelFamily {
    const family = FAMILIES.find((item) => item.slug === slug)
    if (!family) {
        throw new Error(`Unknown family: ${slug}`)
    }
    return family
}

export function getModel(slug: ModelSlug): VehicleModel {
    const model = MODELS.find((item) => item.slug === slug)
    if (!model) {
        throw new Error(`Unknown model: ${slug}`)
    }
    return model
}

// Aceita qualquer texto vindo da URL e devolve undefined quando o modelo não existe
export function findModel(slug: string): VehicleModel | undefined {
    return isModelSlug(slug) ? getModel(slug) : undefined
}

export function getModelsByFamily(family: FamilySlug): VehicleModel[] {
    return MODELS.filter((model) => model.family === family)
}
