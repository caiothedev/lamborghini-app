import { describe, expect, it, vi } from "vitest"

vi.mock("@/_lib/dealerships/service", () => ({
    listDealerships: vi.fn(async () => [
        { id: "1", name: "Lamborghini São Paulo", city: "São Paulo", state: "SP", country: "BR" },
        { id: "2", name: "Lamborghini Milano", city: "Milano", state: "MI", country: "IT" },
    ]),
}))

const { sanitizeQuery, searchModels, searchPages, searchSite, SEARCH_SHORTCUTS } = await import("@/_lib/search")

describe("site search", () => {
    it("finds models by name and family", () => {
        expect(searchModels("urus").map((result) => result.model.slug)).toEqual(["urus-se-performante", "urus-se"])
        expect(searchModels("revuelto sv").map((result) => result.href)).toEqual(["/configurator/revuelto-sv"])
    })

    it("finds pages by translated title and description", () => {
        expect(searchPages("revisao").map((page) => page.id)).toContain("appointments")
    })

    it("ignores accents and case when looking for dealerships", async () => {
        const results = await searchSite("SAO PAULO")
        expect(results.dealerships.map((dealership) => dealership.id)).toEqual(["1"])
    })

    it("sanitizes the query from the url", () => {
        expect(sanitizeQuery(["  urus  ", "x"])).toBe("urus")
        expect(sanitizeQuery(undefined)).toBe("")
        expect(sanitizeQuery("a".repeat(200))).toHaveLength(100)
    })

    it("offers six shortcuts", () => {
        expect(SEARCH_SHORTCUTS).toHaveLength(6)
    })
})
