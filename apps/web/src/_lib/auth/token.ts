import { createHash, randomBytes } from "node:crypto"

// Token opaco entregue no cookie, 32 bytes aleatórios em base64url (43 caracteres)
export function generateSessionToken() {
    return randomBytes(32).toString("base64url")
}

// Apenas o hash vai para o banco, um vazamento da tabela não expõe sessões válidas
export function hashSessionToken(token: string) {
    return createHash("sha256").update(token).digest("hex")
}