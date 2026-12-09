import { existsSync } from "node:fs"
import { join } from "node:path"
import { FAMILIES, FEATURED_MODEL_SLUG, MODELS } from "@lamborghini/catalog"
import { describe, expect, it } from "vitest"

// O Vitest roda a partir da raiz do app web
const publicDir = join(process.cwd(), "public")

describe("catalog assets", () => {
    const paths = [
        ...FAMILIES.flatMap((family) => Object.values(family.images)),
        ...MODELS.flatMap((model) => Object.values(model.images)),
        `/hero/${FEATURED_MODEL_SLUG}.mp4`,
    ]

    it.each(paths)("%s exists in the public folder", (path) => {
        expect(existsSync(join(publicDir, path))).toBe(true)
    })
})
