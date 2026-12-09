import { Prisma } from "@prisma/client"
import { loginSchema, registerSchema } from "@lamborghini/validators"
import { recordAudit } from "@/_lib/audit"
import { prisma } from "@/_lib/prisma"
import { toFieldErrors, type AuthFormState } from "./form-state"
import { sendEmailVerification } from "./email-verification"
import { getDummyHash, hashPassword, verifyPassword } from "./password"

// Resultado compartilhado entre as server actions do site e a API do app mobile
export type AuthResult = { ok: true; userId: string; twoFactorEnabled: boolean } | { ok: false; error: AuthFormState }

export interface LoginValues {
    email?: string
    password?: string
}

export interface RegisterValues extends LoginValues {
    name?: string
    confirmPassword?: string
}

export async function authenticate(values: LoginValues): Promise<AuthResult> {
    const parsed = loginSchema.safeParse(values)

    if (!parsed.success) {
        return {
            ok: false,
            error: { fieldErrors: toFieldErrors(parsed.error.issues), values: { email: values.email } },
        }
    }

    const user = await prisma.user.findUnique({
        where: { email: parsed.data.email },
        select: { id: true, password: true, twoFactorEnabled: true },
    })

    // Sempre compara um hash, mesmo sem usuário, para não revelar quais e-mails existem pelo tempo de resposta
    const isValid = await verifyPassword(parsed.data.password, user?.password ?? (await getDummyHash()))

    if (!user?.password || !isValid) {
        await recordAudit({
            action: "LOGIN_FAILED",
            category: "AUTHENTICATION",
            userId: user?.id,
            entity: "User",
            entityId: user?.id,
        })
        return {
            ok: false,
            error: { formError: "auth.errors.invalidCredentials", values: { email: parsed.data.email } },
        }
    }

    return { ok: true, userId: user.id, twoFactorEnabled: user.twoFactorEnabled }
}

export async function createAccount(values: RegisterValues): Promise<AuthResult> {
    const echoed = { name: values.name, email: values.email }
    const parsed = registerSchema.safeParse(values)

    if (!parsed.success) {
        return { ok: false, error: { fieldErrors: toFieldErrors(parsed.error.issues), values: echoed } }
    }

    const { name, email, password } = parsed.data
    const emailTaken: AuthResult = {
        ok: false,
        error: { fieldErrors: { email: "auth.errors.emailTaken" }, values: { name, email } },
    }

    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } })
    if (existing) {
        return emailTaken
    }

    let userId: string
    try {
        const user = await prisma.user.create({
            data: { name, email, password: await hashPassword(password) },
            select: { id: true },
        })
        userId = user.id
    } catch (error) {
        // Dois cadastros simultâneos com o mesmo e-mail esbarram na restrição única do banco
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return emailTaken
        }
        throw error
    }

    await recordAudit({ action: "CREATE", category: "ACCOUNT", userId, entity: "User", entityId: userId })

    // Uma falha no envio não impede o cadastro, o link pode ser reenviado pelo perfil
    await sendEmailVerification(userId).catch((error: unknown) => {
        console.error("Failed to send email verification", error)
    })

    return { ok: true, userId, twoFactorEnabled: false }
}
