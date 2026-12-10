import { describe, expect, it } from "vitest"
import { openSecret, sealSecret } from "@/_lib/auth/secret-box"

describe("secret box", () => {
    it("encrypts with a random iv and decrypts back", () => {
        const first = sealSecret("JBSWY3DPEHPK3PXP")
        const second = sealSecret("JBSWY3DPEHPK3PXP")

        expect(first).not.toBe(second)
        expect(first).not.toContain("JBSWY3DPEHPK3PXP")
        expect(openSecret(first)).toBe("JBSWY3DPEHPK3PXP")
    })

    it("rejects tampered values", () => {
        const [version, iv, tag, data] = sealSecret("secret").split(".")
        const tampered = [version, iv, tag, `${data!.slice(0, -2)}AA`].join(".")

        expect(() => openSecret(tampered)).toThrow()
        expect(() => openSecret("invalid")).toThrow()
    })
})
