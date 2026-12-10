import { describe, expect, it } from "vitest"
import {
    buildOtpAuthUri,
    decodeBase32,
    encodeBase32,
    generateTotp,
    generateTotpSecret,
    getTimeStep,
    verifyTotp,
} from "@/_lib/auth/totp"

// Segredo de teste da RFC 6238 ("12345678901234567890" em base32)
const RFC_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"

describe("base32", () => {
    it("round trips arbitrary bytes", () => {
        const bytes = Buffer.from("12345678901234567890")
        expect(encodeBase32(bytes)).toBe(RFC_SECRET)
        expect(decodeBase32(RFC_SECRET)).toEqual(bytes)
    })

    it("rejects invalid characters", () => {
        expect(() => decodeBase32("ABC1")).toThrow()
    })
})

describe("generateTotp", () => {
    it.each([
        [59, "287082"],
        [1111111109, "081804"],
        [1234567890, "005924"],
    ])("matches the RFC 6238 vector at %i seconds", (seconds, code) => {
        expect(generateTotp(RFC_SECRET, getTimeStep(seconds * 1000))).toBe(code)
    })

    it("creates 32 character secrets", () => {
        expect(generateTotpSecret()).toMatch(/^[A-Z2-7]{32}$/)
    })
})

describe("verifyTotp", () => {
    const now = 1111111109 * 1000
    const step = getTimeStep(now)

    it("returns the matched step within the tolerance window", () => {
        expect(verifyTotp(RFC_SECRET, generateTotp(RFC_SECRET, step), { now })).toBe(step)
        expect(verifyTotp(RFC_SECRET, generateTotp(RFC_SECRET, step - 1), { now })).toBe(step - 1)
        expect(verifyTotp(RFC_SECRET, generateTotp(RFC_SECRET, step + 2), { now })).toBeNull()
    })

    it("rejects steps that were already used", () => {
        expect(verifyTotp(RFC_SECRET, generateTotp(RFC_SECRET, step), { now, afterStep: step })).toBeNull()
    })

    it("rejects malformed codes", () => {
        expect(verifyTotp(RFC_SECRET, "12345", { now })).toBeNull()
    })
})

describe("buildOtpAuthUri", () => {
    it("builds the uri read by authenticator apps", () => {
        const uri = buildOtpAuthUri({ secret: "ABC", account: "driver@example.com", issuer: "Lamborghini" })
        expect(uri).toBe(
            "otpauth://totp/Lamborghini%3Adriver%40example.com?secret=ABC&issuer=Lamborghini&algorithm=SHA1&digits=6&period=30",
        )
    })
})
