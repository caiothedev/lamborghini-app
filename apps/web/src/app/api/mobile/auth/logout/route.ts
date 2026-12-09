import { recordAudit } from "@/_lib/audit"
import { readBearerToken } from "@/_lib/auth/mobile"
import { revokeSession } from "@/_lib/auth/session"

// Sempre responde sem conteúdo, encerrar uma sessão inexistente não é um erro para o app
export async function POST(request: Request) {
    const session = await revokeSession(readBearerToken(request))

    if (session) {
        await recordAudit({
            action: "LOGOUT",
            category: "AUTHENTICATION",
            userId: session.userId,
            entity: "Session",
            entityId: session.id,
            metadata: { client: "mobile" },
        })
    }

    return new Response(null, { status: 204 })
}
