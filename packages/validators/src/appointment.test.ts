import { describe, expect, it } from "vitest"
import { appointmentSchema, isCalendarDate } from "./appointment"
import { validationMessages } from "./messages"

const valid = {
    dealershipId: "dealer-1",
    serviceType: "INSPECTION",
    date: "2026-12-14",
    time: "10:00",
}

function errorsFor(values: Record<string, unknown>, field: string) {
    const result = appointmentSchema.safeParse(values)
    return (result.error?.issues ?? []).filter((issue) => issue.path[0] === field).map((issue) => issue.message)
}

describe("isCalendarDate", () => {
    it("accepts real dates only", () => {
        expect(isCalendarDate("2028-02-29")).toBe(true)
        expect(isCalendarDate("2026-02-29")).toBe(false)
        expect(isCalendarDate("2026-13-01")).toBe(false)
        expect(isCalendarDate("14/12/2026")).toBe(false)
    })
})

describe("appointmentSchema", () => {
    it("accepts a valid appointment and drops empty optional fields", () => {
        expect(appointmentSchema.parse({ ...valid, vehicleId: "", notes: "  " })).toEqual({
            ...valid,
            vehicleId: undefined,
            notes: undefined,
        })
    })

    it("requires the dealership and a known service", () => {
        expect(errorsFor({ ...valid, dealershipId: " " }, "dealershipId")).toEqual([validationMessages.required])
        expect(errorsFor({ ...valid, serviceType: "WASH" }, "serviceType")).toEqual([validationMessages.required])
    })

    it("rejects invalid dates and times that are not on the hour", () => {
        expect(errorsFor({ ...valid, date: "2026-02-30" }, "date")).toEqual([validationMessages.dateInvalid])
        expect(errorsFor({ ...valid, time: "10:30" }, "time")).toEqual([validationMessages.timeInvalid])
    })

    it("limits the notes length", () => {
        expect(errorsFor({ ...valid, notes: "x".repeat(501) }, "notes")).toEqual([validationMessages.notesTooLong])
    })
})
