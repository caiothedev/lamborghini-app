export const ACCESS_TOKEN_COOKIE = "access_token"

// Sessões valem por 30 dias a partir do login
export const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30

export const SESSION_EXPIRED_ROUTE = "/api/auth/session-expired"

// Links de redefinição de senha valem por 1 hora
export const PASSWORD_RESET_DURATION_MS = 1000 * 60 * 60

export const RESET_PASSWORD_ROUTE = "/reset-password"
export const RESET_TOKEN_PARAM = "token"

// Parâmetro usado pelo login para avisar que a senha foi alterada
export const PASSWORD_RESET_NOTICE_PARAM = "reset"
