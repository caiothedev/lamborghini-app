import bcrypt from "bcryptjs"

const SALT_ROUNDS = 12

let dummyHash: Promise<string> | undefined

export function hashPassword(password: string) {
    return bcrypt.hash(password, SALT_ROUNDS)
}

export function verifyPassword(password: string, hash: string) {
    return bcrypt.compare(password, hash)
}

// Hash usado quando o e-mail não existe, mantém o tempo de resposta parecido e evita revelar contas cadastradas
export function getDummyHash() {
    dummyHash ??= hashPassword("lamborghini-dummy-password")
    return dummyHash
}
