import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
    findValidSession: vi.fn(),
    listVehicles: vi.fn(),
    getVehicle: vi.fn(),
    listAppointments: vi.fn(),
    createAppointment: vi.fn(),
    cancelAppointment: vi.fn(),
    listDealerships: vi.fn(),
    getDealership: vi.fn(),
    getAvailableSlots: vi.fn(),
    listUpcomingEvents: vi.fn(),
    getEvent: vi.fn(),
    authenticate: vi.fn(),
    createTwoFactorChallenge: vi.fn(),
    completeTwoFactorChallenge: vi.fn(),
    requestPasswordReset: vi.fn(),
}))

vi.mock("@/_lib/auth/session", () => ({
    findValidSession: mocks.findValidSession,
    issueSession: vi.fn(async () => ({
        id: "session-1",
        token: "new-token",
        expiresAt: new Date("2027-01-01T00:00:00.000Z"),
    })),
    publicUserSelect: {},
}))
vi.mock("@/_lib/prisma", () => ({
    prisma: { user: { findUniqueOrThrow: vi.fn(async () => ({ id: "user-1", name: "Ferruccio" })) } },
}))
vi.mock("@/_lib/audit", () => ({ recordAudit: vi.fn() }))
vi.mock("@/_lib/vehicles/service", () => ({ listVehicles: mocks.listVehicles, getVehicle: mocks.getVehicle }))
vi.mock("@/_lib/appointments/service", () => ({
    listAppointments: mocks.listAppointments,
    createAppointment: mocks.createAppointment,
    cancelAppointment: mocks.cancelAppointment,
    getAppointment: vi.fn(),
    getAvailableSlots: mocks.getAvailableSlots,
    getBookingWindow: () => ({ minDate: "2026-12-11", maxDate: "2027-03-10" }),
}))
vi.mock("@/_lib/dealerships/service", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/_lib/dealerships/service")>()),
    listDealerships: mocks.listDealerships,
    getDealership: mocks.getDealership,
}))
vi.mock("@/_lib/events/service", () => ({ listUpcomingEvents: mocks.listUpcomingEvents, getEvent: mocks.getEvent }))
vi.mock("@/_lib/auth/service", () => ({ authenticate: mocks.authenticate }))
vi.mock("@/_lib/auth/two-factor", () => ({
    createTwoFactorChallenge: mocks.createTwoFactorChallenge,
    completeTwoFactorChallenge: mocks.completeTwoFactorChallenge,
}))
vi.mock("@/_lib/auth/password-reset", () => ({ requestPasswordReset: mocks.requestPasswordReset }))

const vehicles = await import("@/app/api/mobile/vehicles/route")
const vehicle = await import("@/app/api/mobile/vehicles/[id]/route")
const appointments = await import("@/app/api/mobile/appointments/route")
const cancel = await import("@/app/api/mobile/appointments/[id]/cancel/route")
const dealerships = await import("@/app/api/mobile/dealerships/route")
const slots = await import("@/app/api/mobile/dealerships/[id]/slots/route")
const events = await import("@/app/api/mobile/events/route")
const login = await import("@/app/api/mobile/auth/login/route")
const twoFactor = await import("@/app/api/mobile/auth/two-factor/route")
const forgotPassword = await import("@/app/api/mobile/auth/forgot-password/route")

function request(path: string, { token, body }: { token?: string; body?: unknown } = {}) {
    return new Request(`http://localhost${path}`, {
        method: body === undefined ? "GET" : "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
    })
}

const params = <T extends Record<string, string>>(value: T) => ({ params: Promise.resolve(value) })

beforeEach(() => {
    vi.clearAllMocks()
    mocks.findValidSession.mockImplementation(async (token: string | null) =>
        token === "valid-token" ? { id: "session-1", user: { id: "user-1" } } : null,
    )
})

describe("customer endpoints", () => {
    it("requires a valid bearer token", async () => {
        const response = await vehicles.GET(request("/api/mobile/vehicles"))

        expect(response.status).toBe(401)
        expect(await response.json()).toEqual({ error: { formError: "auth.errors.sessionExpired" } })
        expect(mocks.listVehicles).not.toHaveBeenCalled()
    })

    it("lists only the vehicles of the signed in user", async () => {
        mocks.listVehicles.mockResolvedValue([{ id: "vehicle-1" }])

        const response = await vehicles.GET(request("/api/mobile/vehicles", { token: "valid-token" }))

        expect(await response.json()).toEqual({ vehicles: [{ id: "vehicle-1" }] })
        expect(mocks.listVehicles).toHaveBeenCalledWith("user-1")
        expect(response.headers.get("Cache-Control")).toBe("no-store")
    })

    it("returns 404 for a vehicle of another user", async () => {
        mocks.getVehicle.mockResolvedValue(null)

        const response = await vehicle.GET(
            request("/api/mobile/vehicles/other", { token: "valid-token" }),
            params({ id: "other" }),
        )

        expect(response.status).toBe(404)
        expect(mocks.getVehicle).toHaveBeenCalledWith("user-1", "other")
    })

    it("creates appointments and forwards validation errors", async () => {
        mocks.createAppointment.mockResolvedValueOnce({ ok: true, appointment: { id: "appointment-1" } })
        mocks.createAppointment.mockResolvedValueOnce({
            ok: false,
            status: 409,
            error: { fieldErrors: { time: "appointments.errors.slotUnavailable" } },
        })
        const body = {
            dealershipId: "dealer-1",
            serviceType: "INSPECTION",
            date: "2026-12-14",
            time: "10:00",
            extra: 1,
        }

        const created = await appointments.POST(request("/api/mobile/appointments", { token: "valid-token", body }))
        const conflict = await appointments.POST(request("/api/mobile/appointments", { token: "valid-token", body }))

        expect(created.status).toBe(201)
        expect(mocks.createAppointment).toHaveBeenCalledWith("user-1", {
            dealershipId: "dealer-1",
            vehicleId: undefined,
            serviceType: "INSPECTION",
            date: "2026-12-14",
            time: "10:00",
            notes: undefined,
        })
        expect(conflict.status).toBe(409)
    })

    it("cancels an appointment of the signed in user", async () => {
        mocks.cancelAppointment.mockResolvedValue({
            ok: true,
            appointment: { id: "appointment-1", status: "CANCELLED" },
        })

        const response = await cancel.POST(
            request("/api/mobile/appointments/appointment-1/cancel", { token: "valid-token", body: {} }),
            params({ id: "appointment-1" }),
        )

        expect(response.status).toBe(200)
        expect(mocks.cancelAppointment).toHaveBeenCalledWith("user-1", "appointment-1")
    })
})

describe("public endpoints", () => {
    it("passes the search and the coordinates to the dealership list", async () => {
        mocks.listDealerships.mockResolvedValue([])

        await dealerships.GET(request("/api/mobile/dealerships?q=milano&lat=45.4&lng=9.1&service=1"))
        await dealerships.GET(request("/api/mobile/dealerships?lat=999&lng=9.1"))

        expect(mocks.listDealerships).toHaveBeenNthCalledWith(1, {
            query: "milano",
            near: { latitude: 45.4, longitude: 9.1 },
            onlyService: true,
        })
        expect(mocks.listDealerships).toHaveBeenNthCalledWith(2, {
            query: undefined,
            near: undefined,
            onlyService: false,
        })
    })

    it("validates the date before listing slots", async () => {
        const response = await slots.GET(
            request("/api/mobile/dealerships/dealer-1/slots?date=2026-02-30"),
            params({ id: "dealer-1" }),
        )

        expect(response.status).toBe(400)
        expect(mocks.getDealership).not.toHaveBeenCalled()
    })

    it("lists the slots with the booking window", async () => {
        mocks.getDealership.mockResolvedValue({ id: "dealer-1", timeZone: "Europe/Rome" })
        mocks.getAvailableSlots.mockResolvedValue([
            { time: "09:00", startsAt: "2026-12-14T08:00:00.000Z", available: true },
        ])

        const response = await slots.GET(
            request("/api/mobile/dealerships/dealer-1/slots?date=2026-12-14"),
            params({ id: "dealer-1" }),
        )

        expect(await response.json()).toEqual({
            date: "2026-12-14",
            timeZone: "Europe/Rome",
            minDate: "2026-12-11",
            maxDate: "2027-03-10",
            slots: [{ time: "09:00", startsAt: "2026-12-14T08:00:00.000Z", available: true }],
        })
    })

    it("lists upcoming events", async () => {
        mocks.listUpcomingEvents.mockResolvedValue([{ id: "event-1" }])

        expect(await (await events.GET()).json()).toEqual({ events: [{ id: "event-1" }] })
    })
})

describe("authentication with two-step verification", () => {
    it("returns a challenge instead of a token when the account has 2FA", async () => {
        mocks.authenticate.mockResolvedValue({ ok: true, userId: "user-1", twoFactorEnabled: true })
        mocks.createTwoFactorChallenge.mockResolvedValue({
            token: "challenge",
            expiresAt: new Date("2027-01-01T00:00:00.000Z"),
        })

        const response = await login.POST(
            request("/api/mobile/auth/login", { body: { email: "a@b.com", password: "x" } }),
        )

        expect(await response.json()).toEqual({
            twoFactorRequired: true,
            challengeToken: "challenge",
            expiresAt: "2027-01-01T00:00:00.000Z",
        })
        expect(mocks.createTwoFactorChallenge).toHaveBeenCalledWith("user-1", "mobile")
    })

    it("issues the session after a valid code", async () => {
        mocks.completeTwoFactorChallenge.mockResolvedValue({ ok: true, userId: "user-1" })

        const response = await twoFactor.POST(
            request("/api/mobile/auth/two-factor", { body: { challengeToken: "challenge", code: "123456" } }),
        )

        expect(response.status).toBe(200)
        expect(await response.json()).toMatchObject({ token: "new-token" })
        expect(mocks.completeTwoFactorChallenge).toHaveBeenCalledWith("challenge", { code: "123456" })
    })

    it("asks to sign in again when the challenge expired", async () => {
        mocks.completeTwoFactorChallenge.mockResolvedValue({
            ok: false,
            expired: true,
            error: { formError: "twoFactor.errors.expired" },
        })

        const response = await twoFactor.POST(request("/api/mobile/auth/two-factor", { body: { code: "123456" } }))

        expect(response.status).toBe(401)
    })

    it("requests a password reset link", async () => {
        mocks.requestPasswordReset.mockResolvedValueOnce({ formSuccess: "auth.forgotPassword.success" })
        mocks.requestPasswordReset.mockResolvedValueOnce({ fieldErrors: { email: "validation.email.invalid" } })

        const ok = await forgotPassword.POST(
            request("/api/mobile/auth/forgot-password", { body: { email: "a@b.com" } }),
        )
        const invalid = await forgotPassword.POST(request("/api/mobile/auth/forgot-password", { body: { email: "x" } }))

        expect(ok.status).toBe(200)
        expect(invalid.status).toBe(400)
    })
})
