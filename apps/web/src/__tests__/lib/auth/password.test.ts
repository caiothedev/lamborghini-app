import { describe, expect, it } from "vitest"
import { getDummyHash, hashPassword, verifyPassword } from "@/_lib/auth/password"

describe("password hashing", () => {
    it("verifies the original password and rejects others", async () => {
        const hash = await hashPassword("Countach1974")

        expect(hash).not.toContain("Countach1974")
        await expect(verifyPassword("Countach1974", hash)).resolves.toBe(true)
        await expect(verifyPassword("Countach1975", hash)).resolves.toBe(false)
    })

    it("reuses the same dummy hash between calls", async () => {
        await expect(getDummyHash()).resolves.toBe(await getDummyHash())
    })
})
