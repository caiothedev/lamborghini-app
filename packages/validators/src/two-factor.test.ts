import { describe, expect, it } from "vitest"
import { validationMessages } from "./messages"
import { twoFactorDisableSchema, twoFactorLoginSchema, twoFactorSetupSchema } from "./two-factor"

describe("twoFactorSetupSchema", () => {
    it("removes spaces from the app code", () => {
        expect(twoFactorSetupSchema.parse({ code: "123 456" })).toEqual({ code: "123456" })
    })

    it("rejects codes that are not six digits", () => {
        const result = twoFactorSetupSchema.safeParse({ code: "12345" })
        expect(result.error?.issues[0]?.message).toBe(validationMessages.totpInvalid)
    })
})

describe("twoFactorLoginSchema", () => {
    it("accepts app codes and recovery codes", () => {
        expect(twoFactorLoginSchema.parse({ code: " 123-456 " })).toEqual({ code: "123456" })
        expect(twoFactorLoginSchema.parse({ code: "abcde-23456" })).toEqual({ code: "ABCDE-23456" })
    })

    it("rejects anything else", () => {
        expect(twoFactorLoginSchema.safeParse({ code: "hello" }).success).toBe(false)
        expect(twoFactorLoginSchema.safeParse({ code: "" }).error?.issues[0]?.message).toBe(validationMessages.required)
    })
})

describe("twoFactorDisableSchema", () => {
    it("requires the password and the code", () => {
        const result = twoFactorDisableSchema.safeParse({ password: "", code: "" })
        expect(new Set(result.error?.issues.map((issue) => issue.path[0]))).toEqual(new Set(["password", "code"]))
    })
})
