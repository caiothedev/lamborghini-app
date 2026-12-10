import { randomInt } from "node:crypto"
import {
    twoFactorDisableSchema,
    twoFactorLoginSchema,
    twoFactorSetupSchema,
    RECOVERY_CODE_PATTERN,
} from "@lamborghini/validators"
import { recordAudit } from "@/_lib/audit"
import { issuesToFieldErrors, type FormState } from "@/_lib/form-state"
import { prisma } from "@/_lib/prisma"
import { RECOVERY_CODE_COUNT, TWO_FACTOR_CHALLENGE_DURATION_MS, TWO_FACTOR_MAX_ATTEMPTS } from "./constants"
import { verifyPassword } from "./password"
import { openSecret, sealSecret } from "./secret-box"
import { generateOpaqueToken, hashOpaqueToken } from "./token"
import { buildOtpAuthUri, generateTotpSecret, getTimeStep, TOTP_PERIOD_SECONDS, verifyTotp } from "./totp"

const ISSUER = "Lamborghini"
// Sem letras e números que se confundem na leitura, como O e 0 ou I e 1
const RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

export type TwoFactorField = "code" | "password"
const TWO_FACTOR_FIELDS: readonly TwoFactorField[] = ["code", "password"]

export type TwoFactorFormState = FormState<TwoFactorField> & {
    // Exibidos uma única vez logo após a ativação
    recoveryCodes?: string[]
}

function randomRecoveryCode() {
    const pick = () => RECOVERY_ALPHABET[randomInt(RECOVERY_ALPHABET.length)]
    const block = () => Array.from({ length: 5 }, pick).join("")
    return `${block()}-${block()}`
}

export function generateRecoveryCodes(count = RECOVERY_CODE_COUNT) {
    return Array.from({ length: count }, randomRecoveryCode)
}

function readSecret(sealed: string | null) {
    if (!sealed) {
        return null
    }
    try {
        return openSecret(sealed)
    } catch {
        return null
    }
}

export interface TwoFactorSetup {
    secret: string
    uri: string
}

// Gera uma nova chave pendente, ela só passa a valer depois que o usuário confirmar um código
export async function startTwoFactorSetup(userId: string): Promise<TwoFactorSetup | null> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, twoFactorEnabled: true },
    })
    if (!user || user.twoFactorEnabled) {
        return null
    }

    const secret = generateTotpSecret()
    await prisma.user.update({
        where: { id: userId },
        data: { twoFactorSecret: sealSecret(secret), twoFactorVerifiedAt: null },
    })

    return { secret, uri: buildOtpAuthUri({ secret, account: user.email, issuer: ISSUER }) }
}

export async function getPendingTwoFactorSetup(userId: string): Promise<TwoFactorSetup | null> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, twoFactorEnabled: true, twoFactorSecret: true },
    })
    const secret = user && !user.twoFactorEnabled ? readSecret(user.twoFactorSecret) : null
    if (!user || !secret) {
        return null
    }
    return { secret, uri: buildOtpAuthUri({ secret, account: user.email, issuer: ISSUER }) }
}

export async function cancelTwoFactorSetup(userId: string) {
    await prisma.user.updateMany({ where: { id: userId, twoFactorEnabled: false }, data: { twoFactorSecret: null } })
}

// O último passo aceito fica em twoFactorVerifiedAt, um código já usado não vale de novo
function lastUsedStep(verifiedAt: Date | null) {
    return verifiedAt ? getTimeStep(verifiedAt.getTime()) : -1
}

function stepToDate(step: number) {
    return new Date(step * TOTP_PERIOD_SECONDS * 1000)
}

export async function confirmTwoFactorSetup(userId: string, values: { code?: string }): Promise<TwoFactorFormState> {
    const parsed = twoFactorSetupSchema.safeParse(values)
    if (!parsed.success) {
        return { fieldErrors: issuesToFieldErrors(parsed.error.issues, TWO_FACTOR_FIELDS) }
    }

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { twoFactorEnabled: true, twoFactorSecret: true },
    })
    const secret = user && !user.twoFactorEnabled ? readSecret(user.twoFactorSecret) : null
    if (!secret) {
        return { formError: "twoFactor.errors.setupExpired" }
    }

    const step = verifyTotp(secret, parsed.data.code)
    if (step === null) {
        return { fieldErrors: { code: "twoFactor.errors.invalidCode" } }
    }

    const recoveryCodes = generateRecoveryCodes()
    await prisma.$transaction([
        prisma.twoFactorRecoveryCode.deleteMany({ where: { userId } }),
        prisma.twoFactorRecoveryCode.createMany({
            data: recoveryCodes.map((code) => ({ userId, codeHash: hashOpaqueToken(code) })),
        }),
        prisma.user.update({
            where: { id: userId },
            data: { twoFactorEnabled: true, twoFactorVerifiedAt: stepToDate(step) },
        }),
    ])

    await recordAudit({ action: "TWO_FACTOR_ENABLED", category: "SECURITY", userId, entity: "User", entityId: userId })

    return { formSuccess: "twoFactor.enabledSuccess", recoveryCodes }
}

// Confere um código do aplicativo ou de recuperação, o código de recuperação é consumido
export async function verifySecondFactor(userId: string, code: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { twoFactorEnabled: true, twoFactorSecret: true, twoFactorVerifiedAt: true },
    })
    const secret = user?.twoFactorEnabled ? readSecret(user.twoFactorSecret) : null
    if (!user || !secret) {
        return false
    }

    if (RECOVERY_CODE_PATTERN.test(code)) {
        const { count } = await prisma.twoFactorRecoveryCode.updateMany({
            where: { userId, codeHash: hashOpaqueToken(code), usedAt: null },
            data: { usedAt: new Date() },
        })
        if (count > 0) {
            await recordAudit({
                action: "RECOVERY_CODE_USED",
                category: "SECURITY",
                userId,
                entity: "User",
                entityId: userId,
            })
            return true
        }
        return false
    }

    const step = verifyTotp(secret, code, { afterStep: lastUsedStep(user.twoFactorVerifiedAt) })
    if (step === null) {
        return false
    }

    // Atualiza de forma condicional para duas requisições não aceitarem o mesmo código
    const { count } = await prisma.user.updateMany({
        where: {
            id: userId,
            OR: [{ twoFactorVerifiedAt: null }, { twoFactorVerifiedAt: { lt: stepToDate(step) } }],
        },
        data: { twoFactorVerifiedAt: stepToDate(step) },
    })
    return count > 0
}

export async function disableTwoFactor(
    userId: string,
    values: { password?: string; code?: string },
): Promise<TwoFactorFormState> {
    const parsed = twoFactorDisableSchema.safeParse(values)
    if (!parsed.success) {
        return { fieldErrors: issuesToFieldErrors(parsed.error.issues, TWO_FACTOR_FIELDS) }
    }

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { password: true, twoFactorEnabled: true },
    })
    if (!user?.twoFactorEnabled) {
        return { formSuccess: "twoFactor.disabledSuccess" }
    }
    if (!user.password || !(await verifyPassword(parsed.data.password, user.password))) {
        return { fieldErrors: { password: "twoFactor.errors.invalidPassword" } }
    }
    if (!(await verifySecondFactor(userId, parsed.data.code))) {
        await recordAudit({
            action: "TWO_FACTOR_FAILED",
            category: "SECURITY",
            userId,
            entity: "User",
            entityId: userId,
        })
        return { fieldErrors: { code: "twoFactor.errors.invalidCode" } }
    }

    await prisma.$transaction([
        prisma.twoFactorRecoveryCode.deleteMany({ where: { userId } }),
        prisma.twoFactorChallenge.deleteMany({ where: { userId } }),
        prisma.user.update({
            where: { id: userId },
            data: { twoFactorEnabled: false, twoFactorSecret: null, twoFactorVerifiedAt: null },
        }),
    ])

    await recordAudit({ action: "TWO_FACTOR_DISABLED", category: "SECURITY", userId, entity: "User", entityId: userId })

    return { formSuccess: "twoFactor.disabledSuccess" }
}

export function countRemainingRecoveryCodes(userId: string) {
    return prisma.twoFactorRecoveryCode.count({ where: { userId, usedAt: null } })
}

// Abre o desafio depois que a senha foi validada, o token volta para o navegador ou para o app
export async function createTwoFactorChallenge(userId: string, client: "web" | "mobile") {
    const token = generateOpaqueToken()
    const expiresAt = new Date(Date.now() + TWO_FACTOR_CHALLENGE_DURATION_MS)

    // Um login novo descarta desafios anteriores do mesmo usuário
    await prisma.$transaction([
        prisma.twoFactorChallenge.deleteMany({ where: { userId } }),
        prisma.twoFactorChallenge.create({ data: { tokenHash: hashOpaqueToken(token), userId, expiresAt, client } }),
    ])

    return { token, expiresAt }
}

export async function hasValidTwoFactorChallenge(token: string | null | undefined) {
    if (!token) {
        return false
    }
    const challenge = await prisma.twoFactorChallenge.findUnique({
        where: { tokenHash: hashOpaqueToken(token) },
        select: { expiresAt: true, attempts: true },
    })
    return Boolean(
        challenge && challenge.expiresAt.getTime() > Date.now() && challenge.attempts < TWO_FACTOR_MAX_ATTEMPTS,
    )
}

export type TwoFactorChallengeResult =
    { ok: true; userId: string } | { ok: false; error: TwoFactorFormState; expired: boolean }

const expiredChallenge: TwoFactorChallengeResult = {
    ok: false,
    expired: true,
    error: { formError: "twoFactor.errors.expired" },
}

export async function completeTwoFactorChallenge(
    token: string | null | undefined,
    values: { code?: string },
): Promise<TwoFactorChallengeResult> {
    if (!token) {
        return expiredChallenge
    }

    const parsed = twoFactorLoginSchema.safeParse(values)
    if (!parsed.success) {
        return {
            ok: false,
            expired: false,
            error: { fieldErrors: issuesToFieldErrors(parsed.error.issues, TWO_FACTOR_FIELDS) },
        }
    }

    const challenge = await prisma.twoFactorChallenge.findUnique({
        where: { tokenHash: hashOpaqueToken(token) },
        select: { id: true, userId: true, expiresAt: true, attempts: true },
    })
    if (!challenge || challenge.expiresAt.getTime() <= Date.now()) {
        return expiredChallenge
    }

    // Conta a tentativa antes de verificar, requisições paralelas não ganham tentativas extras
    const { count } = await prisma.twoFactorChallenge.updateMany({
        where: { id: challenge.id, attempts: { lt: TWO_FACTOR_MAX_ATTEMPTS } },
        data: { attempts: { increment: 1 } },
    })
    if (count === 0) {
        await prisma.twoFactorChallenge.deleteMany({ where: { id: challenge.id } })
        return { ok: false, expired: true, error: { formError: "twoFactor.errors.tooManyAttempts" } }
    }

    if (!(await verifySecondFactor(challenge.userId, parsed.data.code))) {
        await recordAudit({
            action: "TWO_FACTOR_FAILED",
            category: "SECURITY",
            userId: challenge.userId,
            entity: "User",
            entityId: challenge.userId,
        })
        return { ok: false, expired: false, error: { fieldErrors: { code: "twoFactor.errors.invalidCode" } } }
    }

    // O desafio é de uso único, quem chegar depois encontra o registro já removido
    const { count: consumed } = await prisma.twoFactorChallenge.deleteMany({ where: { id: challenge.id } })
    if (consumed === 0) {
        return expiredChallenge
    }

    return { ok: true, userId: challenge.userId }
}
