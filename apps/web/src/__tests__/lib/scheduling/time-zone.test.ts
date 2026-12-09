import { describe, expect, it } from "vitest"
import { formatHour, getWeekday, toZonedDateString, zonedTimeToUtc } from "@/_lib/scheduling/time-zone"

describe("zonedTimeToUtc", () => {
    it("converts the wall clock of a time zone to utc", () => {
        expect(zonedTimeToUtc("2026-12-14", 10, "America/Sao_Paulo").toISOString()).toBe("2026-12-14T13:00:00.000Z")
        expect(zonedTimeToUtc("2026-12-14", 10, "Europe/Rome").toISOString()).toBe("2026-12-14T09:00:00.000Z")
        expect(zonedTimeToUtc("2026-12-14", 10, "Asia/Dubai").toISOString()).toBe("2026-12-14T06:00:00.000Z")
    })

    it("follows daylight saving time changes", () => {
        expect(zonedTimeToUtc("2026-01-15", 9, "America/New_York").toISOString()).toBe("2026-01-15T14:00:00.000Z")
        expect(zonedTimeToUtc("2026-07-15", 9, "America/New_York").toISOString()).toBe("2026-07-15T13:00:00.000Z")
    })
})

describe("toZonedDateString", () => {
    it("returns the calendar date in the time zone", () => {
        const instant = new Date("2026-12-14T02:00:00.000Z")
        expect(toZonedDateString(instant, "America/Sao_Paulo")).toBe("2026-12-13")
        expect(toZonedDateString(instant, "Asia/Dubai")).toBe("2026-12-14")
    })
})

describe("helpers", () => {
    it("reads the weekday and formats hours", () => {
        expect(getWeekday("2026-12-14")).toBe(1)
        expect(getWeekday("2026-12-13")).toBe(0)
        expect(formatHour(9)).toBe("09:00")
    })
})
