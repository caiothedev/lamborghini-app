import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
    getDealership: vi.fn(),
    groupBy: vi.fn(),
    vehicleFindFirst: vi.fn(),
    transaction: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    recordAudit: vi.fn(),
}))

vi.mock("@/_lib/dealerships/service", () => ({ getDealership: mocks.getDealership }))
vi.mock("@/_lib/audit", () => ({ recordAudit: mocks.recordAudit }))
vi.mock("@/_lib/prisma", () => ({
    prisma: {
        serviceAppointment: { groupBy: mocks.groupBy },
        vehicle: { findFirst: mocks.vehicleFindFirst },
        $transaction: mocks.transaction,
    },
}))

const { createAppointment, getSlotsForDealership, isCancellable, SLOT_CAPACITY } =
    await import("@/_lib/appointments/service")

const dealership = {
    id: "dealer-1",
    timeZone: "America/Sao_Paulo",
    serviceOpensAt: 9,
    serviceClosesAt: 12,
    offersService: true,
}

// Segunda-feira, 14 de dezembro, e uma referência de "agora" alguns dias antes
const MONDAY = "2026-12-14"
const now = new Date("2026-12-10T12:00:00.000Z")

beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers({ now, toFake: ["Date"] })
    mocks.groupBy.mockResolvedValue([])
    mocks.getDealership.mockResolvedValue(dealership)
    // A transação recebe o mesmo client simulado das consultas
    mocks.transaction.mockImplementation(async (callback: (tx: unknown) => unknown) =>
        callback({ serviceAppointment: { count: mocks.count, create: mocks.create } }),
    )
    mocks.count.mockResolvedValue(0)
})

describe("getSlotsForDealership", () => {
    it("builds hourly slots in the dealership time zone", async () => {
        const slots = await getSlotsForDealership(dealership, MONDAY, now)

        expect(slots).toEqual([
            { time: "09:00", startsAt: "2026-12-14T12:00:00.000Z", available: true },
            { time: "10:00", startsAt: "2026-12-14T13:00:00.000Z", available: true },
            { time: "11:00", startsAt: "2026-12-14T14:00:00.000Z", available: true },
        ])
    })

    it("marks full slots as unavailable", async () => {
        mocks.groupBy.mockResolvedValue([
            { scheduledAt: new Date("2026-12-14T13:00:00.000Z"), _count: { _all: SLOT_CAPACITY } },
        ])

        const slots = await getSlotsForDealership(dealership, MONDAY, now)

        expect(slots.map((slot) => slot.available)).toEqual([true, false, true])
    })

    it("returns no slots on weekends, past days or beyond the booking window", async () => {
        expect(await getSlotsForDealership(dealership, "2026-12-13", now)).toEqual([])
        expect(await getSlotsForDealership(dealership, "2026-12-09", now)).toEqual([])
        expect(await getSlotsForDealership(dealership, "2027-06-01", now)).toEqual([])
        expect(mocks.groupBy).not.toHaveBeenCalled()
    })

    it("blocks slots inside the minimum lead time", async () => {
        const later = new Date("2026-12-10T12:30:00.000Z")
        const slots = await getSlotsForDealership(dealership, "2026-12-11", later)

        // 09:00 em São Paulo é 12:00 UTC, menos de 24 horas depois das 12:30 UTC do dia anterior
        expect(slots.map((slot) => slot.available)).toEqual([false, true, true])
    })
})

describe("createAppointment", () => {
    const values = { dealershipId: "dealer-1", serviceType: "INSPECTION", date: MONDAY, time: "10:00" }

    it("returns field errors for invalid input", async () => {
        const result = await createAppointment("user-1", { ...values, time: "10:30" })

        expect(result).toMatchObject({
            ok: false,
            status: 400,
            error: { fieldErrors: { time: "validation.time.invalid" } },
        })
    })

    it("rejects a vehicle that belongs to another user", async () => {
        mocks.vehicleFindFirst.mockResolvedValue(null)

        const result = await createAppointment("user-1", { ...values, vehicleId: "vehicle-2" })

        expect(mocks.vehicleFindFirst).toHaveBeenCalledWith({
            where: { id: "vehicle-2", userId: "user-1" },
            select: { id: true },
        })
        expect(result).toMatchObject({ ok: false, status: 404 })
    })

    it("creates the appointment at the dealership local time", async () => {
        mocks.create.mockResolvedValue({ id: "appointment-1" })

        const result = await createAppointment("user-1", values)

        expect(result).toEqual({ ok: true, appointment: { id: "appointment-1" } })
        expect(mocks.create.mock.calls[0]![0].data).toMatchObject({
            userId: "user-1",
            dealershipId: "dealer-1",
            serviceType: "INSPECTION",
            scheduledAt: new Date("2026-12-14T13:00:00.000Z"),
        })
        expect(mocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ entityId: "appointment-1" }))
    })

    it("refuses a slot that filled up during the booking", async () => {
        mocks.count.mockResolvedValueOnce(SLOT_CAPACITY).mockResolvedValueOnce(0)

        const result = await createAppointment("user-1", values)

        expect(result).toMatchObject({
            ok: false,
            status: 409,
            error: { fieldErrors: { time: "appointments.errors.slotUnavailable" } },
        })
        expect(mocks.create).not.toHaveBeenCalled()
    })

    it("refuses dealerships without service", async () => {
        mocks.getDealership.mockResolvedValue({ ...dealership, offersService: false })

        const result = await createAppointment("user-1", values)

        expect(result).toMatchObject({ ok: false, status: 404 })
    })
})

describe("isCancellable", () => {
    it("allows cancelling scheduled appointments with enough notice", () => {
        const scheduledAt = new Date(now.getTime() + 3 * 60 * 60 * 1000)
        expect(isCancellable({ status: "SCHEDULED", scheduledAt }, now)).toBe(true)
        expect(isCancellable({ status: "CANCELLED", scheduledAt }, now)).toBe(false)
        expect(isCancellable({ status: "SCHEDULED", scheduledAt: new Date(now.getTime() + 60 * 60 * 1000) }, now)).toBe(
            false,
        )
    })
})
