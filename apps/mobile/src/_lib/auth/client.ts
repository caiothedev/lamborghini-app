import type { ForgotPasswordInput, LoginInput, RegisterInput } from "@lamborghini/validators"
import { apiRequest } from "@/_lib/api"

export interface User {
    id: string
    name: string
    email: string
    role: "CUSTOMER" | "ADMIN"
    imageProfile: string | null
    emailVerified: string | null
    twoFactorEnabled: boolean
}

export interface AuthResponse {
    token: string
    expiresAt: string
    user: User
}

// Contas com 2FA recebem um desafio no lugar do token e confirmam o código em uma segunda chamada
export interface TwoFactorChallengeResponse {
    twoFactorRequired: true
    challengeToken: string
    expiresAt: string
}

export type LoginResponse = AuthResponse | TwoFactorChallengeResponse

export function isTwoFactorChallenge(response: LoginResponse): response is TwoFactorChallengeResponse {
    return "twoFactorRequired" in response && response.twoFactorRequired === true
}

export interface SessionResponse {
    expiresAt: string
    user: User
}

export function requestLogin(input: LoginInput) {
    return apiRequest<LoginResponse>("/api/mobile/auth/login", { method: "POST", body: input })
}

export function requestRegister(input: RegisterInput) {
    return apiRequest<AuthResponse>("/api/mobile/auth/register", { method: "POST", body: input })
}

export function requestSession(token: string) {
    return apiRequest<SessionResponse>("/api/mobile/auth/session", { token })
}

export function requestLogout(token: string) {
    return apiRequest<void>("/api/mobile/auth/logout", { method: "POST", token })
}

export function requestTwoFactor(challengeToken: string, code: string) {
    return apiRequest<AuthResponse>("/api/mobile/auth/two-factor", { method: "POST", body: { challengeToken, code } })
}

export function requestPasswordReset(input: ForgotPasswordInput) {
    return apiRequest<{ formSuccess: string }>("/api/mobile/auth/forgot-password", { method: "POST", body: input })
}
