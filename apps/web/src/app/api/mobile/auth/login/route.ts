import { authErrorResponse, issueMobileSession, readTextFields } from "@/_lib/auth/mobile"
import { authenticate } from "@/_lib/auth/service"

export async function POST(request: Request) {
    const body = await readTextFields(request)
    const result = await authenticate({ email: body.email, password: body.password })

    if (!result.ok) {
        // Erros de campo são de validação, os demais indicam credenciais inválidas
        return authErrorResponse(result.error, result.error.fieldErrors ? 400 : 401)
    }

    return issueMobileSession(result.userId)
}
