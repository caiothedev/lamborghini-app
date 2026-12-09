import { beforeEach, describe, expect, it, vi } from "vitest"
import { sealSecret } from "@/_lib/auth/secret-box"
import { hashOpaqueToken } from "@/_lib/auth/token"
import { generateTotp, getTimeStep } from "@/_lib/auth/totp"

const mocks = vi.hoisted(() => ({
    challengeFindUnique: vi.fn(),
    challengeUpdateMany: vi.fn(),
    challengeDeleteMany: vi.fn(),
    userFindUnique: vi.fn(),
    userUpdateMany: vi.fn(),
    recoveryUpdateMany: vi.fn(),
    recordAudit: vi.fn(),
}))

vi.mock("@/_lib/audit", () => ({ recordAudit: mocks.recordAudit }))
vi.mock("@/_lib/prisma", () => ({
    prisma: {
        twoFactorChallenge: {
            findUnique: mocks.challengeFindUnique,
            updateMany: mocks.challengeUpdateMany,
            deleteMany: mocks.challengeDeleteMany,
        },
        user: { findUnique: mocks.userFindUnique, updateMany: mocks.userUpdateMany },
        twoFactorRecoveryCode: { updateMany: mocks.recoveryUpdateMany },
    },
}))

const { completeTwoFactorChallenge, generateRecoveryCodes } = await import("@/_lib/auth/two-factor")

const SECRET = "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP"
const challenge = { id: "challenge-1", userId: "user-1", expiresAt: new Date(Date.now() + 60_000), attempts: 0 }

beforeEach(() => {
    vi.clearAllMocks()
    mocks.challengeFindUnique.mockResolvedValue(challenge)
    mocks.challengeUpdateMany.mockResolvedValue({ count: 1 })
    mocks.challengeDeleteMany.mockResolvedValue({ count: 1 })
    mocks.userUpdateMany.mockResolvedValue({ count: 1 })
    mocks.userFindUnique.mockResolvedValue({
        twoFactorEnabled: true,
        twoFactorSecret: sealSecret(SECRET),
        twoFactorVerifiedAt: null,
    })
})

describe("completeTwoFactorChallenge", () => {
    it("accepts the current app code and consumes the challenge", async () => {
        const result = await completeTwoFactorChallenge("token", {
            code: generateTotp(SECRET, getTimeStep(Date.now())),
        })

        expect(result).toEqual({ ok: true, userId: "user-1" })
        expect(mocks.challengeFindUnique).toHaveBeenCalledWith(
            expect.objectContaining({ where: { tokenHash: hashOpaqueToken("token") } }),
        )
        expect(mocks.challengeDeleteMany).toHaveBeenCalledWith({ where: { id: "challenge-1" } })
    })

    it("rejects a wrong code and records the failure", async () => {
        const result = await completeTwoFactorChallenge("token", { code: "000000" })

        expect(result).toMatchObject({
            ok: false,
            expired: false,
            error: { fieldErrors: { code: "twoFactor.errors.invalidCode" } },
        })
        expect(mocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: "TWO_FACTOR_FAILED" }))
    })

    it("does not accept a code from a step that was already used", async () => {
        const step = getTimeStep(Date.now())
        mocks.userFindUnique.mockResolvedValue({
            twoFactorEnabled: true,
            twoFactorSecret: sealSecret(SECRET),
            twoFactorVerifiedAt: new Date(step * 30 * 1000),
        })

        const result = await completeTwoFactorChallenge("token", { code: generateTotp(SECRET, step) })

        expect(result.ok).toBe(false)
    })

    it("consumes a recovery code", async () => {
        mocks.recoveryUpdateMany.mockResolvedValue({ count: 1 })

        const result = await completeTwoFactorChallenge("token", { code: "abcde-23456" })

        expect(result).toEqual({ ok: true, userId: "user-1" })
        expect(mocks.recoveryUpdateMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { userId: "user-1", codeHash: hashOpaqueToken("ABCDE-23456"), usedAt: null },
            }),
        )
    })

    it("ends the challenge after too many attempts", async () => {
        mocks.challengeUpdateMany.mockResolvedValue({ count: 0 })

        const result = await completeTwoFactorChallenge("token", { code: "123456" })

        expect(result).toMatchObject({
            ok: false,
            expired: true,
            error: { formError: "twoFactor.errors.tooManyAttempts" },
        })
    })

    it("treats missing or expired challenges as expired", async () => {
        expect(await completeTwoFactorChallenge(undefined, { code: "123456" })).toMatchObject({ expired: true })

        mocks.challengeFindUnique.mockResolvedValue({ ...challenge, expiresAt: new Date(Date.now() - 1) })
        expect(await completeTwoFactorChallenge("token", { code: "123456" })).toMatchObject({ expired: true })
    })
})

describe("generateRecoveryCodes", () => {
    it("creates unique readable codes", () => {
        const codes = generateRecoveryCodes()

        expect(codes).toHaveLength(10)
        expect(new Set(codes).size).toBe(10)
        for (const code of codes) {
            expect(code).toMatch(/^[A-HJ-NP-Z2-9]{5}-[A-HJ-NP-Z2-9]{5}$/)
        }
    })
})
