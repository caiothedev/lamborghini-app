import { describe, expect, it } from "vitest"
import { generateSessionToken, hashSessionToken } from "@/_lib/auth/token"

describe("session tokens", () => {
    it("generates unique url safe tokens", () => {
        const first = generateSessionToken()
        const second = generateSessionToken()

        expect(first).not.toBe(second)
        expect(first).toMatch(/^[A-Za-z0-9_-]{43}$/)
    })

    it("hashes tokens deterministically without exposing the original value", () => {
        const token = generateSessionToken()

        expect(hashSessionToken(token)).toBe(hashSessionToken(token))
        expect(hashSessionToken(token)).toMatch(/^[a-f0-9]{64}$/)
        expect(hashSessionToken(token)).not.toContain(token)
    })
})
