import type { LoginInput, RegisterInput } from "@lamborghini/validators"
import { apiRequest } from "@/_lib/api"

export interface User {
    id: string
    name: string
    email: string
    role: "CUSTOMER" | "ADMIN"
    imageProfile: string | null
}

export interface AuthResponse {
    token: string
    expiresAt: string
    user: User
}

export interface SessionResponse {
    expiresAt: string
    user: User
}

export function requestLogin(input: LoginInput) {
    return apiRequest<AuthResponse>("/api/mobile/auth/login", { method: "POST", body: input })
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
