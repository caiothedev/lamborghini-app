import type { LoginInput, RegisterInput } from "@lamborghini/validators"
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { ApiError } from "@/_lib/api"
import { requestLogin, requestLogout, requestRegister, requestSession, type User } from "@/_lib/auth/client"
import { clearToken, readToken, saveToken } from "@/_lib/auth/storage"

export type AuthStatus = "loading" | "authenticated" | "guest"

interface AuthState {
    status: AuthStatus
    user: User | null
    token: string | null
}

interface AuthContextValue extends AuthState {
    signIn: (input: LoginInput) => Promise<void>
    signUp: (input: RegisterInput) => Promise<void>
    signOut: () => Promise<void>
}

const GUEST: AuthState = { status: "guest", user: null, token: null }

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AuthState>({ status: "loading", user: null, token: null })

    // Ao abrir o app, confirma no servidor se o token guardado ainda vale
    useEffect(() => {
        let isActive = true

        async function restore() {
            const token = await readToken().catch(() => null)
            if (!token) {
                return GUEST
            }

            try {
                const { user } = await requestSession(token)
                return { status: "authenticated", user, token } satisfies AuthState
            } catch (error) {
                // Só descarta o token quando o servidor recusa, uma falha de rede não deve deslogar o usuário
                if (error instanceof ApiError && error.status === 401) {
                    await clearToken().catch(() => undefined)
                }
                return GUEST
            }
        }

        restore().then((next) => {
            if (isActive) {
                setState(next)
            }
        })

        return () => {
            isActive = false
        }
    }, [])

    const startSession = useCallback(async (token: string, user: User) => {
        await saveToken(token)
        setState({ status: "authenticated", user, token })
    }, [])

    const signIn = useCallback(
        async (input: LoginInput) => {
            const { token, user } = await requestLogin(input)
            await startSession(token, user)
        },
        [startSession],
    )

    const signUp = useCallback(
        async (input: RegisterInput) => {
            const { token, user } = await requestRegister(input)
            await startSession(token, user)
        },
        [startSession],
    )

    const signOut = useCallback(async () => {
        const { token } = state
        setState(GUEST)
        await clearToken().catch(() => undefined)

        // O aparelho já saiu da conta, revogar no servidor é melhor esforço
        if (token) {
            await requestLogout(token).catch(() => undefined)
        }
    }, [state])

    const value = useMemo(() => ({ ...state, signIn, signUp, signOut }), [state, signIn, signUp, signOut])

    return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth() {
    const context = use(AuthContext)
    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider")
    }
    return context
}
