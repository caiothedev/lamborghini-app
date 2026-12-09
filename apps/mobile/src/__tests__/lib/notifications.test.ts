import type { Appointment, Vehicle } from "@/_lib/customer"
import { buildReminders } from "@/_lib/notifications"

const DAY_MS = 24 * 60 * 60 * 1000
const now = new Date("2026-12-10T12:00:00.000Z")

function appointment(overrides: Partial<Appointment> = {}): Appointment {
    return {
        id: "appointment-1",
        serviceType: "MAINTENANCE",
        status: "SCHEDULED",
        scheduledAt: new Date(now.getTime() + 3 * DAY_MS).toISOString(),
        notes: null,
        dealership: {
            id: "dealer-1",
            name: "Lamborghini Milano",
            city: "Milano",
            country: "IT",
            street: "Via Gattamelata, 41",
            timeZone: "Europe/Rome",
        },
        vehicle: null,
        ...overrides,
    }
}

function vehicle(overrides: Partial<Vehicle> = {}): Vehicle {
    return {
        id: "vehicle-1",
        modelSlug: "revuelto",
        modelName: "Revuelto",
        vin: "VIN",
        nickname: null,
        year: 2025,
        color: null,
        plate: null,
        mileageKm: 1000,
        lastServiceAt: null,
        nextServiceDueAt: new Date(now.getTime() + 20 * DAY_MS).toISOString(),
        latitude: null,
        longitude: null,
        locationUpdatedAt: null,
        ...overrides,
    }
}

describe("buildReminders", () => {
    it("creates a day-before and a same-day reminder for each scheduled appointment", () => {
        const reminders = buildReminders([appointment()], [], now)

        expect(reminders.map((reminder) => reminder.identifier)).toEqual([
            "lamborghini-reminder:appointment:appointment-1:day-before",
            "lamborghini-reminder:appointment:appointment-1:soon",
        ])
        expect(reminders[0]!.date.getTime()).toBe(new Date(appointment().scheduledAt).getTime() - DAY_MS)
        expect(reminders[0]!.body).toContain("Manutenção amanhã")
        expect(reminders[1]!.body).toContain("Lamborghini Milano")
    })

    it("ignores cancelled appointments and reminders already in the past", () => {
        const soon = appointment({
            id: "soon",
            scheduledAt: new Date(now.getTime() + 3 * 60 * 60 * 1000).toISOString(),
        })
        const cancelled = appointment({ id: "cancelled", status: "CANCELLED" })

        const reminders = buildReminders([soon, cancelled], [], now)

        expect(reminders.map((reminder) => reminder.identifier)).toEqual(["lamborghini-reminder:appointment:soon:soon"])
    })

    it("reminds about a service due one week before the date", () => {
        const reminders = buildReminders([], [vehicle({ nickname: "Toro" })], now)

        expect(reminders).toHaveLength(1)
        expect(reminders[0]!.date.toISOString()).toBe(new Date(now.getTime() + 13 * DAY_MS).toISOString())
        expect(reminders[0]!.body).toContain("Toro")
    })

    it("skips vehicles without a due date or with the reminder in the past", () => {
        const overdue = vehicle({ id: "overdue", nextServiceDueAt: new Date(now.getTime() + 2 * DAY_MS).toISOString() })

        expect(buildReminders([], [vehicle({ nextServiceDueAt: null }), overdue], now)).toEqual([])
    })
})
