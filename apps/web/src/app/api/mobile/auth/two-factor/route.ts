import { errorResponse, issueMobileSession, readTextFields } from "@/_lib/auth/mobile"
import { completeTwoFactorChallenge } from "@/_lib/auth/two-factor"

export async function POST(request: Request) {
    const body = await readTextFields(request)
    const result = await completeTwoFactorChallenge(body.challengeToken, { code: body.code })

    if (!result.ok) {
        // 401 pede para o app voltar ao login, 400 permite tentar outro código
        return errorResponse(result.error, result.expired ? 401 : 400)
    }

    return issueMobileSession(result.userId)
}
