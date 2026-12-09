import { NextResponse } from "next/server"
import { recordAudit } from "@/_lib/audit"
import { prisma } from "@/_lib/prisma"
import type { AuthFormState } from "./form-state"
import type { FormState } from "@/_lib/form-state"
import { findValidSession, publicUserSelect, issueSession } from "./session"

// O app mobile não usa cookies, o token chega no cabeçalho "Authorization: Bearer <token>"
export function readBearerToken(request: Request) {
    const header = request.headers.get("authorization")
    const match = header?.match(/^Bearer\s+(\S+)$/i)
    return match?.[1] ?? null
}

// Lê o corpo como objeto de campos de texto, qualquer outro formato vira um objeto vazio
export async function readTextFields(request: Request): Promise<Record<string, string | undefined>> {
    let body: unknown
    try {
        body = await request.json()
    } catch {
        return {}
    }

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        return {}
    }

    return Object.fromEntries(
        Object.entries(body).map(([key, value]) => [key, typeof value === "string" ? value : undefined]),
    )
}

export function authErrorResponse(error: AuthFormState, status: number) {
    return NextResponse.json({ error }, { status })
}

// Abre uma sessão para o app e devolve o token, que o app guarda no armazenamento seguro do aparelho
export async function issueMobileSession(userId: string, status = 200) {
    const session = await issueSession(userId)
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: publicUserSelect })

    await recordAudit({
        action: "LOGIN",
        category: "AUTHENTICATION",
        userId,
        entity: "Session",
        entityId: session.id,
        metadata: { client: "mobile" },
    })

    return NextResponse.json(
        { token: session.token, expiresAt: session.expiresAt.toISOString(), user },
        { status, headers: { "Cache-Control": "no-store" } },
    )
}

// Respostas da API nunca ficam em cache, elas dependem do usuário e mudam com frequência
export function jsonResponse(body: unknown, status = 200) {
    return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
}

export function errorResponse(error: FormState, status: number) {
    return jsonResponse({ error }, status)
}

export const unauthorizedResponse = () => errorResponse({ formError: "auth.errors.sessionExpired" }, 401)

// Valida o token do cabeçalho, quem chama devolve unauthorizedResponse quando o resultado for null
export function getMobileSession(request: Request) {
    return findValidSession(readBearerToken(request))
}
