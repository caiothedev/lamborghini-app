import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto"

// Segredos sensíveis, como a chave do 2FA, ficam cifrados no banco com AES-256-GCM
const ALGORITHM = "aes-256-gcm"
const IV_BYTES = 12
const VERSION = "v1"

// Chave usada apenas fora de produção para o projeto rodar sem configuração extra
const DEVELOPMENT_SECRET = "lamborghini-development-secret"

function getKey() {
    const secret = process.env.AUTH_SECRET
    if (!secret && process.env.NODE_ENV === "production") {
        throw new Error("AUTH_SECRET must be defined in production")
    }
    return createHash("sha256")
        .update(secret || DEVELOPMENT_SECRET)
        .digest()
}

export function sealSecret(plain: string) {
    const iv = randomBytes(IV_BYTES)
    const cipher = createCipheriv(ALGORITHM, getKey(), iv)
    const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
    const tag = cipher.getAuthTag()
    return [VERSION, iv.toString("base64url"), tag.toString("base64url"), encrypted.toString("base64url")].join(".")
}

export function openSecret(sealed: string) {
    const [version, iv, tag, encrypted] = sealed.split(".")
    if (version !== VERSION || !iv || !tag || !encrypted) {
        throw new Error("Invalid sealed secret")
    }
    const decipher = createDecipheriv(ALGORITHM, getKey(), Buffer.from(iv, "base64url"))
    decipher.setAuthTag(Buffer.from(tag, "base64url"))
    return Buffer.concat([decipher.update(Buffer.from(encrypted, "base64url")), decipher.final()]).toString("utf8")
}
