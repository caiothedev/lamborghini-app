import { z } from "zod"
import { validationMessages as messages } from "./messages"

export const SERVICE_TYPES = ["INSPECTION", "MAINTENANCE", "TIRES", "BODYWORK", "DIAGNOSTICS"] as const

export type ServiceTypeValue = (typeof SERVICE_TYPES)[number]

export const APPOINTMENT_NOTES_MAX_LENGTH = 500

// Data no formato AAAA-MM-DD, a hora é sempre cheia no formato HH:00
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^([01]\d|2[0-3]):00$/

// Confere se a data existe no calendário, "2026-02-30" passa no formato mas não é uma data real
export function isCalendarDate(value: string) {
    if (!DATE_PATTERN.test(value)) {
        return false
    }
    const [year, month, day] = value.split("-").map(Number) as [number, number, number]
    const date = new Date(Date.UTC(year, month - 1, day))
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

const requiredText = z.string({ error: messages.required }).trim().min(1, { error: messages.required })

export const appointmentSchema = z.object({
    dealershipId: requiredText,
    // Campo opcional, um texto vazio vindo do formulário significa "sem veículo"
    vehicleId: z
        .string()
        .trim()
        .optional()
        .transform((value) => value || undefined),
    serviceType: z.enum(SERVICE_TYPES, { error: messages.required }),
    date: requiredText.refine(isCalendarDate, { error: messages.dateInvalid }),
    time: requiredText.regex(TIME_PATTERN, { error: messages.timeInvalid }),
    notes: z
        .string()
        .trim()
        .max(APPOINTMENT_NOTES_MAX_LENGTH, { error: messages.notesTooLong })
        .optional()
        .transform((value) => value || undefined),
})

export type AppointmentInput = z.input<typeof appointmentSchema>
export type AppointmentData = z.output<typeof appointmentSchema>
