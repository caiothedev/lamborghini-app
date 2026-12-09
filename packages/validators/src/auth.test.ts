import { describe, expect, it } from "vitest"
import { forgotPasswordSchema, loginSchema, passwordSchema, registerSchema, resetPasswordSchema } from "./auth"
import { validationMessages } from "./messages"

// Retorna as mensagens de erro de um campo específico
function errorsFor(
    result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } },
    field?: string,
) {
    return (result.error?.issues ?? [])
        .filter((issue) => field === undefined || issue.path[0] === field)
        .map((issue) => issue.message)
}

const validRegister = {
    name: "Ferruccio",
    email: "ferruccio@example.com",
    password: "Miura1966",
    confirmPassword: "Miura1966",
}

describe("loginSchema", () => {
    it("normalizes the email", () => {
        const result = loginSchema.parse({ email: "  Driver@Example.COM ", password: "x" })
        expect(result.email).toBe("driver@example.com")
    })

    it("rejects an invalid email", () => {
        const result = loginSchema.safeParse({ email: "not-an-email", password: "x" })
        expect(errorsFor(result, "email")).toEqual([validationMessages.emailInvalid])
    })

    it("requires email and password", () => {
        const result = loginSchema.safeParse({ email: "", password: "" })
        expect(errorsFor(result, "email")).toEqual([validationMessages.required])
        expect(errorsFor(result, "password")).toEqual([validationMessages.required])
    })

    it("does not apply password strength rules", () => {
        expect(loginSchema.safeParse({ email: "driver@example.com", password: "weak" }).success).toBe(true)
    })
})

describe("passwordSchema", () => {
    it("accepts a strong password", () => {
        expect(passwordSchema.safeParse("Huracan2014").success).toBe(true)
    })

    it.each([
        ["Ab1", validationMessages.passwordTooShort],
        [`Aa1${"x".repeat(70)}`, validationMessages.passwordTooLong],
        ["huracan2014", validationMessages.passwordUppercase],
        ["HURACAN2014", validationMessages.passwordLowercase],
        ["HuracanEvo", validationMessages.passwordNumber],
    ])("rejects %s", (password, message) => {
        expect(errorsFor(passwordSchema.safeParse(password))).toContain(message)
    })
})

describe("registerSchema", () => {
    it("accepts valid data", () => {
        expect(registerSchema.safeParse(validRegister).success).toBe(true)
    })

    it("trims the name", () => {
        expect(registerSchema.parse({ ...validRegister, name: "  Ferruccio  " }).name).toBe("Ferruccio")
    })

    it("rejects a name that is too short", () => {
        const result = registerSchema.safeParse({ ...validRegister, name: " F " })
        expect(errorsFor(result, "name")).toEqual([validationMessages.nameTooShort])
    })

    it("reports mismatched passwords on the confirmation field", () => {
        const result = registerSchema.safeParse({ ...validRegister, confirmPassword: "Miura1967" })
        expect(errorsFor(result, "confirmPassword")).toEqual([validationMessages.passwordMismatch])
    })
})

describe("forgotPasswordSchema", () => {
    it("requires a valid email", () => {
        expect(forgotPasswordSchema.safeParse({ email: "driver@example.com" }).success).toBe(true)
        expect(forgotPasswordSchema.safeParse({ email: "driver" }).success).toBe(false)
    })
})

describe("resetPasswordSchema", () => {
    const validReset = { token: "reset-token", password: "Revuelto2023", confirmPassword: "Revuelto2023" }

    it("accepts a token with a strong password", () => {
        expect(resetPasswordSchema.safeParse(validReset).success).toBe(true)
    })

    it("requires the token", () => {
        const result = resetPasswordSchema.safeParse({ ...validReset, token: "  " })
        expect(errorsFor(result, "token")).toEqual([validationMessages.required])
    })

    it("applies the password strength rules", () => {
        const result = resetPasswordSchema.safeParse({
            ...validReset,
            password: "revuelto",
            confirmPassword: "revuelto",
        })
        expect(errorsFor(result, "password")).toContain(validationMessages.passwordUppercase)
    })

    it("reports mismatched passwords on the confirmation field", () => {
        const result = resetPasswordSchema.safeParse({ ...validReset, confirmPassword: "Revuelto2024" })
        expect(errorsFor(result, "confirmPassword")).toEqual([validationMessages.passwordMismatch])
    })
})
