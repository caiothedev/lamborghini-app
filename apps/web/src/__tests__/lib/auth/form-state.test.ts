import { describe, expect, it } from "vitest"
import { readText, toFieldErrors } from "@/_lib/auth/form-state"

describe("toFieldErrors", () => {
    it("keeps only the first error of each known field", () => {
        const errors = toFieldErrors([
            { path: ["password"], message: "validation.password.tooShort" },
            { path: ["password"], message: "validation.password.number" },
            { path: ["email"], message: "validation.email.invalid" },
            { path: ["unknown"], message: "validation.required" },
            { path: [], message: "validation.required" },
        ])

        expect(errors).toEqual({
            password: "validation.password.tooShort",
            email: "validation.email.invalid",
        })
    })
})

describe("readText", () => {
    it("returns strings and ignores files or missing fields", () => {
        const formData = new FormData()
        formData.set("email", "driver@example.com")
        formData.set("avatar", new File(["x"], "avatar.png"))

        expect(readText(formData, "email")).toBe("driver@example.com")
        expect(readText(formData, "avatar")).toBeUndefined()
        expect(readText(formData, "missing")).toBeUndefined()
    })
})
