import { cookies } from "next/headers"
import { cache } from "react"
import { prisma } from "@/_lib/prisma"
import { ACCESS_TOKEN_COOKIE, SESSION_DURATION_MS } from "./constants"
import { generateSessionToken, hashSessionToken } from "../prisma"

// Campos do usuário que podem circular pelas telas, a senha e os segredos nunca saem do banco
const publicUserSelect = {
    id: true,
    name: true,
    email: true,
    role: true,
    imageProfile: true,
} as const

export async function createSession(userId: string) {
    const token = generateSessionToken()
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS)

    const session = await prisma.session.create({
        data: { token: hashSessionToken(token), userId, expiresAt },
        select: { id: true },
    })

    const cookieStore = await cookies()
    cookieStore.set(ACCESS_TOKEN_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        expires: expiresAt,
    })

    return session
}

// Valida o cookie no banco, o resultado é memorizado durante a renderização da requisição
export const getCurrentSession = cache(async () => {
    const cookieStore = await cookies()
    const token = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value
    if (!token) {
        return null
    }

    const session = await prisma.session.findUnique({
        where: { token: hashSessionToken(token) },
        select: { id: true, expiresAt: true, user: { select: publicUserSelect } },
    })

    if (!session || session.expiresAt.getTime() <= Date.now()) {
        return null
    }

    return { id: session.id, expiresAt: session.expiresAt, user: session.user }
})

export type CurrentSession = NonNullable<Awaited<ReturnType<typeof getCurrentSession>>>

// Remove a sessão do banco e o cookie do navegador, devolve o usuário dono da sessão quando existir
export async function destroyCurrentSession() {
    const cookieStore = await cookies()
    const token = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value
    cookieStore.delete(ACCESS_TOKEN_COOKIE)

    if (!token) {
        return null
    }

    const session = await prisma.session.findUnique({
        where: { token: hashSessionToken(token) },
        select: { id: true, userId: true },
    })

    if (session) {
        // deleteMany não falha se outra requisição já tiver removido a sessão
        await prisma.session.deleteMany({ where: { id: session.id } })
    }

    return session
}