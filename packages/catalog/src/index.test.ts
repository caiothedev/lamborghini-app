import { describe, expect, it } from "vitest"
import {
    FAMILIES,
    FAMILY_SLUGS,
    FEATURED_MODEL_SLUG,
    MODELS,
    MODEL_SLUGS,
    findModel,
    getFamily,
    getModel,
    getModelsByFamily,
    isFamilySlug,
    isModelSlug,
} from "."

describe("catalog data", () => {
    it("defines exactly one model for each model slug", () => {
        expect(MODELS.map((model) => model.slug).sort()).toEqual([...MODEL_SLUGS].sort())
    })

    it("defines exactly one family for each family slug", () => {
        expect(FAMILIES.map((family) => family.slug)).toEqual([...FAMILY_SLUGS])
    })

    it("gives every family at least one model", () => {
        for (const slug of FAMILY_SLUGS) {
            expect(getModelsByFamily(slug).length, slug).toBeGreaterThan(0)
        }
    })

    it("builds image paths from the slugs", () => {
        expect(getFamily("urus").images).toEqual({
            wordmark: "/models/wordmark/urus.png",
            showcase: "/models/family/urus.webp",
        })
        expect(getModel("revuelto-sv").images.configure).toBe("/models/configure/revuelto-sv.webp")
    })

    it("capitalizes family names", () => {
        expect(getFamily("temerario").name).toBe("Temerario")
    })

    it("features an existing model", () => {
        expect(getModel(FEATURED_MODEL_SLUG).name).toBe("Temerario Spyder")
    })
})

describe("lookups", () => {
    it("finds models from untrusted strings", () => {
        expect(findModel("urus-se")?.name).toBe("Urus SE")
        expect(findModel("countach")).toBeUndefined()
        expect(findModel("constructor")).toBeUndefined()
    })

    it("validates slugs", () => {
        expect(isModelSlug("revuelto")).toBe(true)
        expect(isModelSlug("REVUELTO")).toBe(false)
        expect(isFamilySlug("urus")).toBe(true)
        expect(isFamilySlug("urus-se")).toBe(false)
    })

    it("filters models by family", () => {
        expect(getModelsByFamily("revuelto").map((model) => model.slug)).toEqual(["revuelto-sv", "revuelto"])
    })
})
