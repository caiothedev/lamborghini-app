import { createHmac, randomBytes, timingSafeEqual } from "node:crypto"

// Implementação do TOTP (RFC 6238) compatível com Google Authenticator, 1Password e similares

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
export const TOTP_PERIOD_SECONDS = 30
const TOTP_DIGITS = 6
const SECRET_BYTES = 20

export function encodeBase32(buffer: Uint8Array) {
    let bits = 0
    let value = 0
    let output = ""
    for (const byte of buffer) {
        value = (value << 8) | byte
        bits += 8
        while (bits >= 5) {
            output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31]
            bits -= 5
        }
    }
    if (bits > 0) {
        output += BASE32_ALPHABET[(value << (5 - bits)) & 31]
    }
    return output
}

export function decodeBase32(input: string) {
    const clean = input.toUpperCase().replace(/=+$/, "").replace(/\s/g, "")
    let bits = 0
    let value = 0
    const bytes: number[] = []
    for (const char of clean) {
        const index = BASE32_ALPHABET.indexOf(char)
        if (index === -1) {
            throw new Error("Invalid base32 character")
        }
        value = (value << 5) | index
        bits += 5
        if (bits >= 8) {
            bytes.push((value >>> (bits - 8)) & 255)
            bits -= 8
        }
    }
    return Buffer.from(bytes)
}

export function generateTotpSecret() {
    return encodeBase32(randomBytes(SECRET_BYTES))
}

export function getTimeStep(timestampMs: number) {
    return Math.floor(timestampMs / 1000 / TOTP_PERIOD_SECONDS)
}

export function generateTotp(secret: string, step: number) {
    const counter = Buffer.alloc(8)
    counter.writeBigUInt64BE(BigInt(step))
    const digest = createHmac("sha1", decodeBase32(secret)).update(counter).digest()
    const offset = digest[digest.length - 1]! & 0x0f
    const binary = (digest.readUInt32BE(offset) & 0x7fffffff) % 10 ** TOTP_DIGITS
    return String(binary).padStart(TOTP_DIGITS, "0")
}

// Aceita o passo atual e um vizinho de cada lado para tolerar relógios levemente fora de sincronia.
// Devolve o passo usado, quem chama guarda esse valor para impedir que o mesmo código seja reutilizado.
export function verifyTotp(secret: string, code: string, { now = Date.now(), window = 1, afterStep = -1 } = {}) {
    if (!/^\d{6}$/.test(code)) {
        return null
    }
    const current = getTimeStep(now)
    for (let delta = -window; delta <= window; delta++) {
        const step = current + delta
        if (step <= afterStep) {
            continue
        }
        const expected = Buffer.from(generateTotp(secret, step))
        if (timingSafeEqual(expected, Buffer.from(code))) {
            return step
        }
    }
    return null
}

// URI lida pelos aplicativos autenticadores ao escanear o QR code
export function buildOtpAuthUri({ secret, account, issuer }: { secret: string; account: string; issuer: string }) {
    const label = encodeURIComponent(`${issuer}:${account}`)
    const params = new URLSearchParams({
        secret,
        issuer,
        algorithm: "SHA1",
        digits: String(TOTP_DIGITS),
        period: String(TOTP_PERIOD_SECONDS),
    })
    return `otpauth://totp/${label}?${params.toString()}`
}
