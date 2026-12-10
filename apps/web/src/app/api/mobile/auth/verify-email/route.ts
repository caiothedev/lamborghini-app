import { errorResponse, getMobileSession, jsonResponse, unauthorizedResponse } from "@/_lib/auth/mobile"
import { sendEmailVerification } from "@/_lib/auth/email-verification"

// Reenvia o link de verificação para o e-mail da conta logada
export async function POST(request: Request) {
    const session = await getMobileSession(request)
    if (!session) {
        return unauthorizedResponse()
    }

    const result = await sendEmailVerification(session.user.id)
    if (result === "too-soon") {
        return errorResponse({ formError: "profile.verificationTooSoon" }, 429)
    }

    return jsonResponse({ status: result })
}
