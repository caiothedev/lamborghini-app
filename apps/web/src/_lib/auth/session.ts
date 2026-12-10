import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"
import { prisma } from "@/_lib/prisma"
import { ACCESS_TOKEN_COOKIE, SESSION_DURATION_MS, SESSION_EXPIRED_ROUTE } from "./constants"
import { generateSessionToken, hashSessionToken } from "./token"

// Campos do usuário que podem circular pelas telas, a senha e os segredos nunca saem do banco
export const publicUserSelect = {
    id: true,
    name: true,
    email: true,
    role: true,
    imageProfile: true,
    emailVerified: true,
    twoFactorEnabled: true,
} as const

// Grava a sessão no banco e devolve o token original, que só existe neste momento
export async function issueSession(userId: string) {
    const token = generateSessionToken()
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS)

    const session = await prisma.session.create({
        data: { token: hashSessionToken(token), userId, expiresAt },
        select: { id: true },
    })

    return { id: session.id, token, expiresAt }
}

// Sessão do navegador, o token fica guardado em um cookie httpOnly
export async function createSession(userId: string) {
    const session = await issueSession(userId)

    const cookieStore = await cookies()
    cookieStore.set(ACCESS_TOKEN_COOKIE, session.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        expires: session.expiresAt,
    })

    return { id: session.id }
}

// Valida um token recebido do cookie ou do cabeçalho Authorization
export async function findValidSession(token: string | null | undefined) {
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
}

export type ValidSession = NonNullable<Awaited<ReturnType<typeof findValidSession>>>

// Remove a sessão ligada ao token e devolve o dono quando ela existir
export async function revokeSession(token: string | null | undefined) {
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

// Valida o cookie no banco, o resultado é memorizado durante a renderização da requisição
export const getCurrentSession = cache(async () => {
    const cookieStore = await cookies()
    return findValidSession(cookieStore.get(ACCESS_TOKEN_COOKIE)?.value)
})

export type CurrentSession = ValidSession

// Exige uma sessão válida e redireciona quando não houver.
// Layouts e páginas renderizam em paralelo no Next, então cada página protegida chama esta função
// em vez de confiar só no layout. O cache acima garante uma única consulta ao banco por requisição.
export async function requireSession(): Promise<CurrentSession> {
    const session = await getCurrentSession()
    if (!session) {
        redirect(SESSION_EXPIRED_ROUTE)
    }
    return session
}

// Remove a sessão do banco e o cookie do navegador, devolve o usuário dono da sessão quando existir
export async function destroyCurrentSession() {
    const cookieStore = await cookies()
    const token = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value
    cookieStore.delete(ACCESS_TOKEN_COOKIE)

    return revokeSession(token)
}
