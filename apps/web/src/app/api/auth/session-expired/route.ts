import { NextResponse, type NextRequest } from "next/server"
import { ACCESS_TOKEN_COOKIE } from "@/_lib/auth/constants"
import { getCurrentSession } from "@/_lib/auth/session"
import { AUTHENTICATED_HOME_ROUTE, LOGIN_ROUTE } from "@/_lib/routes"

// Destino das páginas protegidas quando o cookie existe mas a sessão não é mais válida.
// Sem limpar o cookie o proxy devolveria o usuário para a área logada em um loop de redirecionamentos.
export async function GET(request: NextRequest) {
    const session = await getCurrentSession()
    const destination = session ? AUTHENTICATED_HOME_ROUTE : LOGIN_ROUTE
    const response = NextResponse.redirect(new URL(destination, request.url))

    if (!session) {
        response.cookies.delete(ACCESS_TOKEN_COOKIE)
    }

    return response
}
