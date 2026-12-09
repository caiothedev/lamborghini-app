import { authErrorResponse, issueMobileSession, readTextFields } from "@/_lib/auth/mobile"
import { createAccount } from "@/_lib/auth/service"

export async function POST(request: Request) {
    const body = await readTextFields(request)
    const result = await createAccount({
        name: body.name,
        email: body.email,
        password: body.password,
        confirmPassword: body.confirmPassword,
    })

    if (!result.ok) {
        const emailTaken = result.error.fieldErrors?.email === "auth.errors.emailTaken"
        return authErrorResponse(result.error, emailTaken ? 409 : 400)
    }

    return issueMobileSession(result.userId, 201)
}
