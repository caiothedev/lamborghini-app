import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
    userFindUnique: vi.fn(),
    userUpdate: vi.fn(),
    tokenFindUnique: vi.fn(),
    tokenCreate: vi.fn(),
    tokenDeleteMany: vi.fn(),
    tokenUpdateMany: vi.fn(),
    sessionDeleteMany: vi.fn(),
    recordAudit: vi.fn(),
    sendPasswordResetMail: vi.fn(),
}))

vi.mock("@/_lib/prisma", () => {
    const prisma = {
        user: { findUnique: mocks.userFindUnique, update: mocks.userUpdate },
        passwordResetToken: {
            findUnique: mocks.tokenFindUnique,
            create: mocks.tokenCreate,
            deleteMany: mocks.tokenDeleteMany,
            updateMany: mocks.tokenUpdateMany,
        },
        session: { deleteMany: mocks.sessionDeleteMany },
        // Executa tanto a lista de operações quanto a transação interativa com o mesmo cliente falso
        $transaction: async (input: unknown) =>
            typeof input === "function" ? input(prisma) : Promise.all(input as Promise<unknown>[]),
    }
    return { prisma }
})

vi.mock("@/_lib/audit", () => ({ recordAudit: mocks.recordAudit }))
vi.mock("@/_lib/mail", () => ({ sendPasswordResetMail: mocks.sendPasswordResetMail }))

vi.mock("@/_lib/auth/password", () => ({
    hashPassword: async (password: string) => `hashed:${password}`,
}))

const { requestPasswordReset, resetPassword, findValidResetToken } = await import("@/_lib/auth/password-reset")
const { hashOpaqueToken } = await import("@/_lib/auth/token")

const validReset = { token: "reset-token", password: "Revuelto2023", confirmPassword: "Revuelto2023" }

beforeEach(() => {
    vi.clearAllMocks()
    mocks.tokenUpdateMany.mockResolvedValue({ count: 1 })
})

describe("requestPasswordReset", () => {
    it("returns field errors for an invalid email", async () => {
        const state = await requestPasswordReset({ email: "invalid" })

        expect(state.fieldErrors).toEqual({ email: "validation.email.invalid" })
        expect(state.values).toEqual({ email: "invalid" })
        expect(mocks.userFindUnique).not.toHaveBeenCalled()
    })

    it("answers with the same success message when the email is unknown", async () => {
        mocks.userFindUnique.mockResolvedValue(null)

        const state = await requestPasswordReset({ email: "ghost@example.com" })

        expect(state).toEqual({ formSuccess: "auth.forgotPassword.success" })
        expect(mocks.tokenCreate).not.toHaveBeenCalled()
        expect(mocks.sendPasswordResetMail).not.toHaveBeenCalled()
    })

    it("stores only the token hash and mails the link with the raw token", async () => {
        mocks.userFindUnique.mockResolvedValue({ id: "user-1", email: "driver@example.com" })

        const state = await requestPasswordReset({ email: "Driver@Example.com" })

        expect(state).toEqual({ formSuccess: "auth.forgotPassword.success" })
        expect(mocks.userFindUnique).toHaveBeenCalledWith(
            expect.objectContaining({ where: { email: "driver@example.com" } }),
        )
        expect(mocks.tokenDeleteMany).toHaveBeenCalledWith({ where: { userId: "user-1", usedAt: null } })

        const { resetUrl } = mocks.sendPasswordResetMail.mock.calls[0][0]
        const rawToken = new URL(resetUrl).searchParams.get("token")
        expect(new URL(resetUrl).pathname).toBe("/reset-password")
        expect(rawToken).toBeTruthy()

        const { data } = mocks.tokenCreate.mock.calls[0][0]
        expect(data.tokenHash).toBe(hashOpaqueToken(rawToken!))
        expect(data.tokenHash).not.toBe(rawToken)
        expect(data.expiresAt.getTime()).toBeGreaterThan(Date.now())
    })
})

describe("findValidResetToken", () => {
    it("returns null for missing, used or expired tokens", async () => {
        expect(await findValidResetToken(undefined)).toBeNull()

        mocks.tokenFindUnique.mockResolvedValueOnce(null)
        expect(await findValidResetToken("unknown")).toBeNull()

        mocks.tokenFindUnique.mockResolvedValueOnce({
            id: "token-1",
            userId: "user-1",
            expiresAt: new Date(Date.now() + 60_000),
            usedAt: new Date(),
        })
        expect(await findValidResetToken("used")).toBeNull()

        mocks.tokenFindUnique.mockResolvedValueOnce({
            id: "token-1",
            userId: "user-1",
            expiresAt: new Date(Date.now() - 1),
            usedAt: null,
        })
        expect(await findValidResetToken("expired")).toBeNull()
    })
})

describe("resetPassword", () => {
    it("returns password errors while keeping the link usable", async () => {
        const result = await resetPassword({ ...validReset, confirmPassword: "Revuelto2024" })

        expect(result).toEqual({
            ok: false,
            error: { fieldErrors: { confirmPassword: "validation.password.mismatch" } },
        })
        expect(mocks.tokenFindUnique).not.toHaveBeenCalled()
    })

    it("rejects a missing token", async () => {
        const result = await resetPassword({ ...validReset, token: "" })

        expect(result).toEqual({ ok: false, error: { formError: "auth.errors.invalidResetToken" } })
    })

    it("rejects an expired token", async () => {
        mocks.tokenFindUnique.mockResolvedValue({
            id: "token-1",
            userId: "user-1",
            expiresAt: new Date(Date.now() - 1),
            usedAt: null,
        })

        const result = await resetPassword(validReset)

        expect(result).toEqual({ ok: false, error: { formError: "auth.errors.invalidResetToken" } })
        expect(mocks.userUpdate).not.toHaveBeenCalled()
    })

    it("rejects a token consumed by a concurrent request", async () => {
        mocks.tokenFindUnique.mockResolvedValue({
            id: "token-1",
            userId: "user-1",
            expiresAt: new Date(Date.now() + 60_000),
            usedAt: null,
        })
        mocks.tokenUpdateMany.mockResolvedValue({ count: 0 })

        const result = await resetPassword(validReset)

        expect(result.ok).toBe(false)
        expect(mocks.userUpdate).not.toHaveBeenCalled()
    })

    it("updates the password, revokes every session and records the audit", async () => {
        mocks.tokenFindUnique.mockResolvedValue({
            id: "token-1",
            userId: "user-1",
            expiresAt: new Date(Date.now() + 60_000),
            usedAt: null,
        })

        const result = await resetPassword(validReset)

        expect(result).toEqual({ ok: true, userId: "user-1" })
        expect(mocks.tokenFindUnique).toHaveBeenCalledWith(
            expect.objectContaining({ where: { tokenHash: hashOpaqueToken("reset-token") } }),
        )
        expect(mocks.userUpdate).toHaveBeenCalledWith({
            where: { id: "user-1" },
            data: { password: "hashed:Revuelto2023" },
        })
        expect(mocks.sessionDeleteMany).toHaveBeenCalledWith({ where: { userId: "user-1" } })
        expect(mocks.recordAudit).toHaveBeenCalledWith(
            expect.objectContaining({ action: "PASSWORD_RESET", userId: "user-1" }),
        )
    })
})
