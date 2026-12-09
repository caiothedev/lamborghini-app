import type { AuditAction, AuditCategory, Prisma } from "@prisma/client"
import { headers } from "next/headers"
import { prisma } from "@/_lib/prisma"

interface AuditEntry {
    action: AuditAction
    category: AuditCategory
    userId?: string
    description?: string
    entity?: string
    entityId?: string
    metadata?: Prisma.InputJsonValue
}

// Registra eventos sensíveis com origem da requisição, falhas aqui nunca interrompem o fluxo principal
export async function recordAudit(entry: AuditEntry) {
    try {
        const requestHeaders = await headers()
        const forwardedFor = requestHeaders.get("x-forwarded-for")
        await prisma.auditLog.create({
            data: {
                ...entry,
                ipAddress: forwardedFor?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip"),
                userAgent: requestHeaders.get("user-agent"),
            },
        })
    } catch (error) {
        console.error("Failed to record audit log", error)
    }
}
