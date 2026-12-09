import { NextResponse } from "next/server"
import { authErrorResponse, readBearerToken } from "@/_lib/auth/mobile"
import { findValidSession } from "@/_lib/auth/session"

// Devolve o usuário dono do token, o app usa para restaurar a sessão ao abrir
export async function GET(request: Request) {
    const session = await findValidSession(readBearerToken(request))

    if (!session) {
        return authErrorResponse({ formError: "auth.errors.sessionExpired" }, 401)
    }

    return NextResponse.json(
        { expiresAt: session.expiresAt.toISOString(), user: session.user },
        { headers: { "Cache-Control": "no-store" } },
    )
}
