"use server"

import { Prisma } from "@prisma/client"
import { loginSchema, registerSchema } from "@lamborghini/validators"
import { redirect } from "next/navigation"
import { recordAudit } from "@/_lib/audit"
import { prisma } from "@/_lib/prisma"
import { AUTHENTICATED_HOME_ROUTE, CALLBACK_PARAM, sanitizeCallbackUrl } from "@/_lib/routes"
import { readText, toFieldErrors, type AuthFormState } from "./form-state"
import { getDummyHash, hashPassword, verifyPassword } from "./password"
import { createSession, destroyCurrentSession } from "./session"

export async function login(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
    const email = readText(formData, "email")
    const parsed = loginSchema.safeParse({ email, password: readText(formData, "password") })

    if (!parsed.success) {
        return { fieldErrors: toFieldErrors(parsed.error.issues), values: { email } }
    }

    const user = await prisma.user.findUnique({
        where: { email: parsed.data.email },
        select: { id: true, password: true },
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
        return { formError: "auth.errors.invalidCredentials", values: { email: parsed.data.email } }
    }

    const session = await createSession(user.id)
    await recordAudit({
        action: "LOGIN",
        category: "AUTHENTICATION",
        userId: user.id,
        entity: "Session",
        entityId: session.id,
    })

    redirect(sanitizeCallbackUrl(readText(formData, CALLBACK_PARAM)))
}

export async function register(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
    const values = { name: readText(formData, "name"), email: readText(formData, "email") }
    const parsed = registerSchema.safeParse({
        ...values,
        password: readText(formData, "password"),
        confirmPassword: readText(formData, "confirmPassword"),
    })

    if (!parsed.success) {
        return { fieldErrors: toFieldErrors(parsed.error.issues), values }
    }

    const { name, email, password } = parsed.data
    const emailTaken: AuthFormState = { fieldErrors: { email: "auth.errors.emailTaken" }, values: { name, email } }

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

    const session = await createSession(userId)
    await recordAudit({ action: "LOGIN", category: "AUTHENTICATION", userId, entity: "Session", entityId: session.id })

    redirect(AUTHENTICATED_HOME_ROUTE)
}

export async function logout() {
    const session = await destroyCurrentSession()

    if (session) {
        await recordAudit({
            action: "LOGOUT",
            category: "AUTHENTICATION",
            userId: session.userId,
            entity: "Session",
            entityId: session.id,
        })
    }

    redirect("/")
}