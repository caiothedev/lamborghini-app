import { Prisma } from "@prisma/client"
import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
    findUnique: vi.fn(),
    create: vi.fn(),
    createSession: vi.fn(),
    destroyCurrentSession: vi.fn(),
    recordAudit: vi.fn(),
    requestPasswordReset: vi.fn(),
    resetPassword: vi.fn(),
}))

vi.mock("@/_lib/auth/password-reset", () => ({
    requestPasswordReset: mocks.requestPasswordReset,
    resetPassword: mocks.resetPassword,
}))

vi.mock("@/_lib/prisma", () => ({
    prisma: { user: { findUnique: mocks.findUnique, create: mocks.create } },
}))

vi.mock("@/_lib/auth/session", () => ({
    createSession: mocks.createSession,
    destroyCurrentSession: mocks.destroyCurrentSession,
}))

vi.mock("@/_lib/audit", () => ({ recordAudit: mocks.recordAudit }))

// Hash falso para os testes não pagarem o custo do bcrypt
vi.mock("@/_lib/auth/password", () => ({
    hashPassword: async (password: string) => `hashed:${password}`,
    verifyPassword: async (password: string, hash: string) => hash === `hashed:${password}`,
    getDummyHash: async () => "dummy",
}))

// O redirect do Next interrompe a execução lançando um erro, o mock reproduz esse comportamento
vi.mock("next/navigation", () => ({
    redirect: (url: string) => {
        throw new Error(`REDIRECT:${url}`)
    },
}))

const { forgotPassword, login, logout, register, resetPassword } = await import("@/_lib/auth/actions")

function form(values: Record<string, string>) {
    const formData = new FormData()
    for (const [key, value] of Object.entries(values)) {
        formData.set(key, value)
    }
    return formData
}

const validRegister = {
    name: "Ferruccio Lamborghini",
    email: "Ferruccio@Example.com",
    password: "Miura1966",
    confirmPassword: "Miura1966",
}

beforeEach(() => {
    vi.clearAllMocks()
    mocks.createSession.mockResolvedValue({ id: "session-1" })
})

describe("login", () => {
    it("returns field errors without touching the database when the input is invalid", async () => {
        const state = await login({}, form({ email: "invalid", password: "" }))

        expect(state.fieldErrors).toEqual({ email: "validation.email.invalid", password: "validation.required" })
        expect(state.values).toEqual({ email: "invalid" })
        expect(mocks.findUnique).not.toHaveBeenCalled()
    })

    it("rejects unknown emails with a generic message", async () => {
        mocks.findUnique.mockResolvedValue(null)

        const state = await login({}, form({ email: "driver@example.com", password: "Huracan2014" }))

        expect(state.formError).toBe("auth.errors.invalidCredentials")
        expect(mocks.createSession).not.toHaveBeenCalled()
        expect(mocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: "LOGIN_FAILED" }))
    })

    it("rejects a wrong password with the same generic message", async () => {
        mocks.findUnique.mockResolvedValue({ id: "user-1", password: "hashed:Huracan2014" })

        const state = await login({}, form({ email: "driver@example.com", password: "Huracan2015" }))

        expect(state.formError).toBe("auth.errors.invalidCredentials")
        expect(state.values).toEqual({ email: "driver@example.com" })
        expect(mocks.recordAudit).toHaveBeenCalledWith(
            expect.objectContaining({ action: "LOGIN_FAILED", userId: "user-1" }),
        )
    })

    it("creates a session and redirects to a safe callback url", async () => {
        mocks.findUnique.mockResolvedValue({ id: "user-1", password: "hashed:Huracan2014" })

        await expect(
            login({}, form({ email: "driver@example.com", password: "Huracan2014", callbackUrl: "/home/garage" })),
        ).rejects.toThrow("REDIRECT:/home/garage")

        expect(mocks.createSession).toHaveBeenCalledWith("user-1")
        expect(mocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: "LOGIN", userId: "user-1" }))
    })

    it("ignores external callback urls", async () => {
        mocks.findUnique.mockResolvedValue({ id: "user-1", password: "hashed:Huracan2014" })

        await expect(
            login({}, form({ email: "driver@example.com", password: "Huracan2014", callbackUrl: "//evil.com" })),
        ).rejects.toThrow("REDIRECT:/home")
    })
})

describe("register", () => {
    it("returns validation errors and keeps the typed values", async () => {
        const state = await register({}, form({ ...validRegister, confirmPassword: "Miura1967" }))

        expect(state.fieldErrors).toEqual({ confirmPassword: "validation.password.mismatch" })
        expect(state.values).toEqual({ name: validRegister.name, email: validRegister.email })
        expect(mocks.create).not.toHaveBeenCalled()
    })

    it("refuses an email that is already registered", async () => {
        mocks.findUnique.mockResolvedValue({ id: "user-1" })

        const state = await register({}, form(validRegister))

        expect(state.fieldErrors).toEqual({ email: "auth.errors.emailTaken" })
        expect(mocks.create).not.toHaveBeenCalled()
    })

    it("handles a concurrent registration with the same email", async () => {
        mocks.findUnique.mockResolvedValue(null)
        mocks.create.mockRejectedValue(
            new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
                code: "P2002",
                clientVersion: "test",
            }),
        )

        const state = await register({}, form(validRegister))

        expect(state.fieldErrors).toEqual({ email: "auth.errors.emailTaken" })
    })

    it("creates the user with a hashed password, signs in and redirects", async () => {
        mocks.findUnique.mockResolvedValue(null)
        mocks.create.mockResolvedValue({ id: "user-2" })

        await expect(register({}, form(validRegister))).rejects.toThrow("REDIRECT:/home")

        expect(mocks.create).toHaveBeenCalledWith({
            data: { name: "Ferruccio Lamborghini", email: "ferruccio@example.com", password: "hashed:Miura1966" },
            select: { id: true },
        })
        expect(mocks.createSession).toHaveBeenCalledWith("user-2")
        expect(mocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: "CREATE", userId: "user-2" }))
    })
})

describe("logout", () => {
    it("destroys the session, records the event and redirects home", async () => {
        mocks.destroyCurrentSession.mockResolvedValue({ id: "session-1", userId: "user-1" })

        await expect(logout()).rejects.toThrow("REDIRECT:/")

        expect(mocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: "LOGOUT", userId: "user-1" }))
    })

    it("only redirects when there is no session", async () => {
        mocks.destroyCurrentSession.mockResolvedValue(null)

        await expect(logout()).rejects.toThrow("REDIRECT:/")

        expect(mocks.recordAudit).not.toHaveBeenCalled()
    })
})

describe("forgotPassword", () => {
    it("forwards the typed email to the reset request", async () => {
        mocks.requestPasswordReset.mockResolvedValue({ formSuccess: "auth.forgotPassword.success" })

        const state = await forgotPassword({}, form({ email: "driver@example.com" }))

        expect(mocks.requestPasswordReset).toHaveBeenCalledWith({ email: "driver@example.com" })
        expect(state).toEqual({ formSuccess: "auth.forgotPassword.success" })
    })
})

describe("resetPassword", () => {
    const values = { token: "reset-token", password: "Revuelto2023", confirmPassword: "Revuelto2023" }

    it("returns the error state when the reset fails", async () => {
        mocks.resetPassword.mockResolvedValue({ ok: false, error: { formError: "auth.errors.invalidResetToken" } })

        const state = await resetPassword({}, form(values))

        expect(mocks.resetPassword).toHaveBeenCalledWith(values)
        expect(state).toEqual({ formError: "auth.errors.invalidResetToken" })
    })

    it("redirects to login with a notice after the password changes", async () => {
        mocks.resetPassword.mockResolvedValue({ ok: true, userId: "user-1" })

        await expect(resetPassword({}, form(values))).rejects.toThrow("REDIRECT:/login?reset=1")
    })
})
