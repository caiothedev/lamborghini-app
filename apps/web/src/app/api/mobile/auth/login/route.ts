import { authErrorResponse, issueMobileSession, jsonResponse, readTextFields } from "@/_lib/auth/mobile"
import { authenticate } from "@/_lib/auth/service"
import { createTwoFactorChallenge } from "@/_lib/auth/two-factor"

export async function POST(request: Request) {
    const body = await readTextFields(request)
    const result = await authenticate({ email: body.email, password: body.password })

    if (!result.ok) {
        // Erros de campo são de validação, os demais indicam credenciais inválidas
        return authErrorResponse(result.error, result.error.fieldErrors ? 400 : 401)
    }

    // Com 2FA o app recebe um desafio e envia o código para /api/mobile/auth/two-factor
    if (result.twoFactorEnabled) {
        const challenge = await createTwoFactorChallenge(result.userId, "mobile")
        return jsonResponse({
            twoFactorRequired: true,
            challengeToken: challenge.token,
            expiresAt: challenge.expiresAt.toISOString(),
        })
    }

    return issueMobileSession(result.userId)
}
