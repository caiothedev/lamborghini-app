import { forgotPasswordSchema, resetPasswordSchema } from "@lamborghini/validators"
import { recordAudit } from "@/_lib/audit"
import { sendPasswordResetMail } from "@/_lib/mail"
import { prisma } from "@/_lib/prisma"
import { PASSWORD_RESET_DURATION_MS, RESET_PASSWORD_ROUTE, RESET_TOKEN_PARAM } from "./constants"
import { toFieldErrors, type AuthFormState } from "./form-state"
import { hashPassword } from "./password"
import { generateOpaqueToken, hashOpaqueToken } from "./token"

export interface ForgotPasswordValues {
    email?: string
}

export interface ResetPasswordValues {
    token?: string
    password?: string
    confirmPassword?: string
}

export type ResetPasswordResult = { ok: true; userId: string } | { ok: false; error: AuthFormState }

const invalidToken: ResetPasswordResult = { ok: false, error: { formError: "auth.errors.invalidResetToken" } }

export function buildResetPasswordUrl(token: string) {
    const url = new URL(RESET_PASSWORD_ROUTE, process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000")
    url.searchParams.set(RESET_TOKEN_PARAM, token)
    return url.toString()
}

// Sempre responde com a mesma mensagem de sucesso para não revelar quais e-mails estão cadastrados
export async function requestPasswordReset(values: ForgotPasswordValues): Promise<AuthFormState> {
    const parsed = forgotPasswordSchema.safeParse(values)

    if (!parsed.success) {
        return { fieldErrors: toFieldErrors(parsed.error.issues), values: { email: values.email } }
    }

    const success: AuthFormState = { formSuccess: "auth.forgotPassword.success" }

    const user = await prisma.user.findUnique({
        where: { email: parsed.data.email },
        select: { id: true, email: true },
    })

    if (!user) {
        return success
    }

    const token = generateOpaqueToken()

    // Um novo pedido invalida os links anteriores, apenas o mais recente funciona
    await prisma.$transaction([
        prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } }),
        prisma.passwordResetToken.create({
            data: {
                tokenHash: hashOpaqueToken(token),
                userId: user.id,
                expiresAt: new Date(Date.now() + PASSWORD_RESET_DURATION_MS),
            },
        }),
    ])

    await sendPasswordResetMail({ to: user.email, resetUrl: buildResetPasswordUrl(token) })

    return success
}

// Busca um token ainda utilizável, usado pela página para não exibir o formulário com um link morto
export async function findValidResetToken(token: string | null | undefined) {
    if (!token) {
        return null
    }

    const record = await prisma.passwordResetToken.findUnique({
        where: { tokenHash: hashOpaqueToken(token) },
        select: { id: true, userId: true, expiresAt: true, usedAt: true },
    })

    if (!record || record.usedAt || record.expiresAt.getTime() <= Date.now()) {
        return null
    }

    return { id: record.id, userId: record.userId }
}

export async function resetPassword(values: ResetPasswordValues): Promise<ResetPasswordResult> {
    const parsed = resetPasswordSchema.safeParse(values)

    if (!parsed.success) {
        // Sem token não adianta corrigir os campos, o link precisa ser solicitado de novo
        if (parsed.error.issues.some((issue) => issue.path[0] === "token")) {
            return invalidToken
        }
        return { ok: false, error: { fieldErrors: toFieldErrors(parsed.error.issues) } }
    }

    const record = await findValidResetToken(parsed.data.token)

    if (!record) {
        return invalidToken
    }

    const password = await hashPassword(parsed.data.password)

    // Marca o token como usado de forma condicional, duas requisições simultâneas não reaproveitam o mesmo link
    const consumed = await prisma.$transaction(async (tx) => {
        const { count } = await tx.passwordResetToken.updateMany({
            where: { id: record.id, usedAt: null },
            data: { usedAt: new Date() },
        })

        if (count === 0) {
            return false
        }

        await tx.user.update({ where: { id: record.userId }, data: { password } })
        // Encerra todas as sessões abertas, quem estava com a senha antiga perde o acesso
        await tx.session.deleteMany({ where: { userId: record.userId } })
        await tx.passwordResetToken.deleteMany({ where: { userId: record.userId, usedAt: null } })

        return true
    })

    if (!consumed) {
        return invalidToken
    }

    await recordAudit({
        action: "PASSWORD_RESET",
        category: "SECURITY",
        userId: record.userId,
        entity: "User",
        entityId: record.userId,
    })

    return { ok: true, userId: record.userId }
}
