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

// Links de verificação de e-mail valem por 24 horas
export const EMAIL_VERIFICATION_DURATION_MS = 1000 * 60 * 60 * 24
// Intervalo mínimo entre dois envios do link de verificação
export const EMAIL_VERIFICATION_RESEND_INTERVAL_MS = 1000 * 60
export const VERIFY_EMAIL_ROUTE = "/verify-email"
export const VERIFY_TOKEN_PARAM = "token"
export const VERIFY_STATUS_PARAM = "status"
export const VERIFY_STATUS_SUCCESS = "verified"

// Cookie com o desafio de 2FA entre a senha e o código do aplicativo
export const TWO_FACTOR_CHALLENGE_COOKIE = "two_factor_challenge"
export const TWO_FACTOR_ROUTE = "/login/two-factor"
// O usuário tem 10 minutos e 5 tentativas para digitar o código
export const TWO_FACTOR_CHALLENGE_DURATION_MS = 1000 * 60 * 10
export const TWO_FACTOR_MAX_ATTEMPTS = 5
export const RECOVERY_CODE_COUNT = 10
