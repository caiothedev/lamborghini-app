import { errorResponse, jsonResponse, readTextFields } from "@/_lib/auth/mobile"
import { requestPasswordReset } from "@/_lib/auth/password-reset"

// O link enviado por e-mail abre a página de redefinição do site
export async function POST(request: Request) {
    const body = await readTextFields(request)
    const result = await requestPasswordReset({ email: body.email })

    if (result.fieldErrors) {
        return errorResponse(result, 400)
    }

    return jsonResponse(result)
}
