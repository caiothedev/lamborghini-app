import { recordAudit } from "@/_lib/audit"
import { sendEmailVerificationMail } from "@/_lib/mail"
import { prisma } from "@/_lib/prisma"
import {
    EMAIL_VERIFICATION_DURATION_MS,
    EMAIL_VERIFICATION_RESEND_INTERVAL_MS,
    VERIFY_EMAIL_ROUTE,
    VERIFY_TOKEN_PARAM,
} from "./constants"
import { generateOpaqueToken, hashOpaqueToken } from "./token"

export function buildVerifyEmailUrl(token: string) {
    const url = new URL(VERIFY_EMAIL_ROUTE, process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000")
    url.searchParams.set(VERIFY_TOKEN_PARAM, token)
    return url.toString()
}

export type SendVerificationResult = "sent" | "already-verified" | "too-soon" | "not-found"

// Gera um novo link de verificação, links anteriores deixam de valer
export async function sendEmailVerification(userId: string, now = new Date()): Promise<SendVerificationResult> {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, emailVerified: true } })
    if (!user) {
        return "not-found"
    }
    if (user.emailVerified) {
        return "already-verified"
    }

    // Limita o reenvio para o botão não virar uma forma de disparar e-mails em massa
    const latest = await prisma.emailVerificationToken.findFirst({
        where: { userId, usedAt: null },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
    })
    if (latest && now.getTime() - latest.createdAt.getTime() < EMAIL_VERIFICATION_RESEND_INTERVAL_MS) {
        return "too-soon"
    }

    const token = generateOpaqueToken()
    await prisma.$transaction([
        prisma.emailVerificationToken.deleteMany({ where: { userId, usedAt: null } }),
        prisma.emailVerificationToken.create({
            data: {
                tokenHash: hashOpaqueToken(token),
                userId,
                expiresAt: new Date(now.getTime() + EMAIL_VERIFICATION_DURATION_MS),
            },
        }),
    ])

    await sendEmailVerificationMail({ to: user.email, url: buildVerifyEmailUrl(token) })
    return "sent"
}

export async function findValidVerificationToken(token: string | null | undefined) {
    if (!token) {
        return null
    }
    const record = await prisma.emailVerificationToken.findUnique({
        where: { tokenHash: hashOpaqueToken(token) },
        select: { id: true, userId: true, expiresAt: true, usedAt: true },
    })
    if (!record || record.usedAt || record.expiresAt.getTime() <= Date.now()) {
        return null
    }
    return { id: record.id, userId: record.userId }
}

// Consome o token e marca o e-mail como verificado, devolve o usuário ou null quando o link não vale
export async function verifyEmail(token: string | null | undefined) {
    const record = await findValidVerificationToken(token)
    if (!record) {
        return null
    }

    const verified = await prisma.$transaction(async (tx) => {
        const { count } = await tx.emailVerificationToken.updateMany({
            where: { id: record.id, usedAt: null },
            data: { usedAt: new Date() },
        })
        if (count === 0) {
            return false
        }
        await tx.user.update({ where: { id: record.userId }, data: { emailVerified: new Date() } })
        return true
    })

    if (!verified) {
        return null
    }

    await recordAudit({
        action: "EMAIL_VERIFIED",
        category: "ACCOUNT",
        userId: record.userId,
        entity: "User",
        entityId: record.userId,
    })

    return { userId: record.userId }
}
