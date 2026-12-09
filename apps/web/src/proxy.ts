import { NextResponse, type NextRequest } from "next/server"
import { ACCESS_TOKEN_COOKIE } from "@/_lib/auth/constants"
import { CALLBACK_PARAM, resolveRouteAccess, sanitizeCallbackUrl } from "@/_lib/routes"

export { ACCESS_TOKEN_COOKIE }

// O proxy só confere se o cookie existe para redirecionar rápido, a validação real da sessão acontece no servidor
export function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl
    const isAuthenticated = Boolean(request.cookies.get(ACCESS_TOKEN_COOKIE)?.value)

    const decision = resolveRouteAccess(pathname, isAuthenticated)

    if (decision.type === "next") {
        return NextResponse.next()
    }

    const url = request.nextUrl.clone()
    url.pathname = decision.pathname
    url.search = ""

    if (decision.callbackUrl) {
        // Mantém a query string para o usuário voltar exatamente para onde estava
        url.searchParams.set(CALLBACK_PARAM, sanitizeCallbackUrl(`${decision.callbackUrl}${search}`))
    }

    return NextResponse.redirect(url)
}

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
}
