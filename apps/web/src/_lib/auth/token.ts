import { createHash, randomBytes } from "node:crypto"

// Token opaco, 32 bytes aleatórios em base64url (43 caracteres)
export function generateOpaqueToken() {
    return randomBytes(32).toString("base64url")
}

// Apenas o hash vai para o banco, um vazamento da tabela não expõe tokens válidos
export function hashOpaqueToken(token: string) {
    return createHash("sha256").update(token).digest("hex")
}

// Token de sessão entregue no cookie ou no cabeçalho Authorization
export const generateSessionToken = generateOpaqueToken
export const hashSessionToken = hashOpaqueToken
