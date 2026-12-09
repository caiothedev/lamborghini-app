import { beforeEach, describe, expect, it, vi } from "vitest"
import { hashSessionToken } from "@/_lib/auth/token"

const mocks = vi.hoisted(() => ({
    userFindUnique: vi.fn(),
    userFindUniqueOrThrow: vi.fn(),
    userCreate: vi.fn(),
    sessionCreate: vi.fn(),
    sessionFindUnique: vi.fn(),
    sessionDeleteMany: vi.fn(),
    recordAudit: vi.fn(),
}))

vi.mock("@/_lib/prisma", () => ({
    prisma: {
        user: {
            findUnique: mocks.userFindUnique,
            findUniqueOrThrow: mocks.userFindUniqueOrThrow,
            create: mocks.userCreate,
        },
        session: {
            create: mocks.sessionCreate,
            findUnique: mocks.sessionFindUnique,
            deleteMany: mocks.sessionDeleteMany,
        },
    },
}))

vi.mock("@/_lib/audit", () => ({ recordAudit: mocks.recordAudit }))

// Hash falso para os testes não pagarem o custo do bcrypt
vi.mock("@/_lib/auth/password", () => ({
    hashPassword: async (password: string) => `hashed:${password}`,
    verifyPassword: async (password: string, hash: string) => hash === `hashed:${password}`,
    getDummyHash: async () => "dummy",
}))

const { POST: login } = await import("@/app/api/mobile/auth/login/route")
const { POST: register } = await import("@/app/api/mobile/auth/register/route")
const { POST: logout } = await import("@/app/api/mobile/auth/logout/route")
const { GET: session } = await import("@/app/api/mobile/auth/session/route")

const publicUser = {
    id: "user-1",
    name: "Ferruccio",
    email: "ferruccio@example.com",
    role: "CUSTOMER",
    imageProfile: null,
}

function jsonRequest(body: unknown, token?: string) {
    return new Request("http://localhost/api/mobile/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: typeof body === "string" ? body : JSON.stringify(body),
    })
}

function bearerRequest(token?: string) {
    return new Request("http://localhost/api/mobile/auth/session", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
}

beforeEach(() => {
    vi.clearAllMocks()
    mocks.sessionCreate.mockResolvedValue({ id: "session-1" })
    mocks.userFindUniqueOrThrow.mockResolvedValue(publicUser)
})

describe("POST /api/mobile/auth/login", () => {
    it("returns a token and the public user for valid credentials", async () => {
        mocks.userFindUnique.mockResolvedValue({ id: "user-1", password: "hashed:Huracan2014" })

        const response = await login(jsonRequest({ email: "Ferruccio@Example.com", password: "Huracan2014" }))
        const body = await response.json()

        expect(response.status).toBe(200)
        expect(body.token).toMatch(/^[\w-]{43}$/)
        expect(body.user).toEqual(publicUser)
        expect(response.headers.get("cache-control")).toBe("no-store")
        // Apenas o hash do token é gravado no banco
        expect(mocks.sessionCreate).toHaveBeenCalledWith(
            expect.objectContaining({ data: expect.objectContaining({ token: hashSessionToken(body.token) }) }),
        )
        expect(mocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: "LOGIN" }))
    })

    it("responds 400 with field errors for invalid input", async () => {
        const response = await login(jsonRequest({ email: "invalid" }))

        expect(response.status).toBe(400)
        expect((await response.json()).error.fieldErrors).toEqual({
            email: "validation.email.invalid",
            password: "validation.required",
        })
        expect(mocks.userFindUnique).not.toHaveBeenCalled()
    })

    it("responds 401 with a generic message for wrong credentials", async () => {
        mocks.userFindUnique.mockResolvedValue({ id: "user-1", password: "hashed:Huracan2014" })

        const response = await login(jsonRequest({ email: "ferruccio@example.com", password: "Wrong1234" }))

        expect(response.status).toBe(401)
        expect((await response.json()).error.formError).toBe("auth.errors.invalidCredentials")
        expect(mocks.sessionCreate).not.toHaveBeenCalled()
    })

    it("treats a malformed body as empty input", async () => {
        const response = await login(jsonRequest("not json"))

        expect(response.status).toBe(400)
    })
})

describe("POST /api/mobile/auth/register", () => {
    const validRegister = {
        name: "Ferruccio Lamborghini",
        email: "ferruccio@example.com",
        password: "Miura1966",
        confirmPassword: "Miura1966",
    }

    it("creates the account and responds 201 with a session", async () => {
        mocks.userFindUnique.mockResolvedValue(null)
        mocks.userCreate.mockResolvedValue({ id: "user-1" })

        const response = await register(jsonRequest(validRegister))

        expect(response.status).toBe(201)
        expect((await response.json()).user).toEqual(publicUser)
        expect(mocks.userCreate).toHaveBeenCalledWith(
            expect.objectContaining({ data: expect.objectContaining({ password: "hashed:Miura1966" }) }),
        )
    })

    it("responds 409 when the email is taken", async () => {
        mocks.userFindUnique.mockResolvedValue({ id: "user-2" })

        const response = await register(jsonRequest(validRegister))

        expect(response.status).toBe(409)
        expect((await response.json()).error.fieldErrors).toEqual({ email: "auth.errors.emailTaken" })
    })

    it("never echoes passwords back", async () => {
        const response = await register(jsonRequest({ ...validRegister, confirmPassword: "Other1966" }))
        const body = await response.json()

        expect(response.status).toBe(400)
        expect(JSON.stringify(body)).not.toContain("Miura1966")
    })
})

describe("GET /api/mobile/auth/session", () => {
    it("returns the user for a valid bearer token", async () => {
        const expiresAt = new Date(Date.now() + 60_000)
        mocks.sessionFindUnique.mockResolvedValue({ id: "session-1", expiresAt, user: publicUser })

        const response = await session(bearerRequest("valid-token"))

        expect(response.status).toBe(200)
        expect(await response.json()).toEqual({ expiresAt: expiresAt.toISOString(), user: publicUser })
        expect(mocks.sessionFindUnique).toHaveBeenCalledWith(
            expect.objectContaining({ where: { token: hashSessionToken("valid-token") } }),
        )
    })

    it("responds 401 without a token", async () => {
        const response = await session(bearerRequest())

        expect(response.status).toBe(401)
        expect(mocks.sessionFindUnique).not.toHaveBeenCalled()
    })

    it("responds 401 for an expired session", async () => {
        mocks.sessionFindUnique.mockResolvedValue({ id: "session-1", expiresAt: new Date(0), user: publicUser })

        const response = await session(bearerRequest("old-token"))

        expect(response.status).toBe(401)
        expect((await response.json()).error.formError).toBe("auth.errors.sessionExpired")
    })
})

describe("POST /api/mobile/auth/logout", () => {
    it("revokes the session and records the logout", async () => {
        mocks.sessionFindUnique.mockResolvedValue({ id: "session-1", userId: "user-1" })

        const response = await logout(jsonRequest({}, "valid-token"))

        expect(response.status).toBe(204)
        expect(mocks.sessionDeleteMany).toHaveBeenCalledWith({ where: { id: "session-1" } })
        expect(mocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: "LOGOUT" }))
    })

    it("succeeds silently when there is no session", async () => {
        const response = await logout(jsonRequest({}))

        expect(response.status).toBe(204)
        expect(mocks.sessionDeleteMany).not.toHaveBeenCalled()
        expect(mocks.recordAudit).not.toHaveBeenCalled()
    })
})
