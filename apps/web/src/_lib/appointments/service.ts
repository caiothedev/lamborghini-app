import { Prisma, type AppointmentStatus, type ServiceType } from "@prisma/client"
import { appointmentSchema, isCalendarDate } from "@lamborghini/validators"
import { recordAudit } from "@/_lib/audit"
import { getDealership } from "@/_lib/dealerships/service"
import { issuesToFieldErrors, type FormState } from "@/_lib/form-state"
import { prisma } from "@/_lib/prisma"
import { formatHour, getWeekday, parseHour, toZonedDateString, zonedTimeToUtc } from "@/_lib/scheduling/time-zone"

const HOUR_MS = 1000 * 60 * 60
const DAY_MS = HOUR_MS * 24

// Antecedência mínima para a oficina se preparar e janela máxima de agendamento
export const APPOINTMENT_MIN_LEAD_MS = DAY_MS
export const APPOINTMENT_MAX_AHEAD_DAYS = 90
// Quantos atendimentos a oficina comporta no mesmo horário
export const SLOT_CAPACITY = 2
// Atendimento de segunda a sexta
const SERVICE_WEEKDAYS = new Set([1, 2, 3, 4, 5])
// Prazo mínimo antes do horário para o cliente cancelar sozinho
export const CANCELLATION_MIN_NOTICE_MS = 2 * HOUR_MS

export type AppointmentField = "dealershipId" | "vehicleId" | "serviceType" | "date" | "time" | "notes"

const APPOINTMENT_FIELDS: readonly AppointmentField[] = [
    "dealershipId",
    "vehicleId",
    "serviceType",
    "date",
    "time",
    "notes",
]

export type AppointmentFormState = FormState<AppointmentField>

export interface TimeSlot {
    time: string
    startsAt: string
    available: boolean
}

interface SlotDealership {
    id: string
    timeZone: string
    serviceOpensAt: number
    serviceClosesAt: number
}

// Primeiro e último dia aceitos para agendamento, no fuso da concessionária
export function getBookingWindow(timeZone: string, now = new Date()) {
    return {
        minDate: toZonedDateString(new Date(now.getTime() + APPOINTMENT_MIN_LEAD_MS), timeZone),
        maxDate: toZonedDateString(new Date(now.getTime() + APPOINTMENT_MAX_AHEAD_DAYS * DAY_MS), timeZone),
    }
}

// Monta os horários do dia, marcando como indisponíveis os lotados ou fora da janela de agendamento
export async function getSlotsForDealership(dealership: SlotDealership, date: string, now = new Date()) {
    if (!isCalendarDate(date) || !SERVICE_WEEKDAYS.has(getWeekday(date))) {
        return []
    }

    const { minDate, maxDate } = getBookingWindow(dealership.timeZone, now)
    if (date < minDate || date > maxDate) {
        return []
    }

    const hours: number[] = []
    for (let hour = dealership.serviceOpensAt; hour < dealership.serviceClosesAt; hour++) {
        hours.push(hour)
    }
    if (hours.length === 0) {
        return []
    }

    const dayStart = zonedTimeToUtc(date, hours[0]!, dealership.timeZone)
    const dayEnd = zonedTimeToUtc(date, hours.at(-1)!, dealership.timeZone)

    const booked = await prisma.serviceAppointment.groupBy({
        by: ["scheduledAt"],
        where: { dealershipId: dealership.id, status: "SCHEDULED", scheduledAt: { gte: dayStart, lte: dayEnd } },
        _count: { _all: true },
    })
    const bookedByTime = new Map(booked.map((entry) => [entry.scheduledAt.getTime(), entry._count._all]))
    const earliest = now.getTime() + APPOINTMENT_MIN_LEAD_MS

    return hours.map<TimeSlot>((hour) => {
        const startsAt = zonedTimeToUtc(date, hour, dealership.timeZone)
        const isFull = (bookedByTime.get(startsAt.getTime()) ?? 0) >= SLOT_CAPACITY
        return {
            time: formatHour(hour),
            startsAt: startsAt.toISOString(),
            available: !isFull && startsAt.getTime() >= earliest,
        }
    })
}

export async function getAvailableSlots(dealershipId: string, date: string) {
    const dealership = await getDealership(dealershipId)
    if (!dealership || !dealership.offersService) {
        return null
    }
    return getSlotsForDealership(dealership, date)
}

export const appointmentSelect = {
    id: true,
    serviceType: true,
    status: true,
    scheduledAt: true,
    notes: true,
    cancelledAt: true,
    createdAt: true,
    dealership: { select: { id: true, name: true, city: true, country: true, street: true, timeZone: true } },
    vehicle: { select: { id: true, modelSlug: true, nickname: true, plate: true } },
} as const

export type AppointmentSummary = Prisma.ServiceAppointmentGetPayload<{ select: typeof appointmentSelect }>

export type CreateAppointmentResult =
    { ok: true; appointment: AppointmentSummary } | { ok: false; error: AppointmentFormState; status: number }

const slotUnavailable: CreateAppointmentResult = {
    ok: false,
    status: 409,
    error: { fieldErrors: { time: "appointments.errors.slotUnavailable" } },
}

// Fluxo compartilhado entre a server action do site e a API do app
export async function createAppointment(
    userId: string,
    values: Partial<Record<AppointmentField, string>>,
): Promise<CreateAppointmentResult> {
    const parsed = appointmentSchema.safeParse(values)
    if (!parsed.success) {
        return {
            ok: false,
            status: 400,
            error: { fieldErrors: issuesToFieldErrors(parsed.error.issues, APPOINTMENT_FIELDS) },
        }
    }

    const { dealershipId, vehicleId, serviceType, date, time, notes } = parsed.data

    const dealership = await getDealership(dealershipId)
    if (!dealership || !dealership.offersService) {
        return {
            ok: false,
            status: 404,
            error: { fieldErrors: { dealershipId: "appointments.errors.dealershipNotFound" } },
        }
    }

    if (vehicleId) {
        const vehicle = await prisma.vehicle.findFirst({ where: { id: vehicleId, userId }, select: { id: true } })
        if (!vehicle) {
            return {
                ok: false,
                status: 404,
                error: { fieldErrors: { vehicleId: "appointments.errors.vehicleNotFound" } },
            }
        }
    }

    const slots = await getSlotsForDealership(dealership, date)
    const slot = slots.find((item) => item.time === time)
    if (!slot?.available) {
        return slotUnavailable
    }

    const scheduledAt = zonedTimeToUtc(date, parseHour(time), dealership.timeZone)

    try {
        // A transação serializável impede que duas reservas simultâneas ultrapassem a capacidade do horário
        const appointment = await prisma.$transaction(
            async (tx) => {
                const [taken, ownBooking] = await Promise.all([
                    tx.serviceAppointment.count({ where: { dealershipId, scheduledAt, status: "SCHEDULED" } }),
                    tx.serviceAppointment.count({ where: { userId, scheduledAt, status: "SCHEDULED" } }),
                ])
                if (taken >= SLOT_CAPACITY || ownBooking > 0) {
                    return null
                }
                return tx.serviceAppointment.create({
                    data: { userId, dealershipId, vehicleId, serviceType, scheduledAt, notes },
                    select: appointmentSelect,
                })
            },
            { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
        )

        if (!appointment) {
            return slotUnavailable
        }

        await recordAudit({
            action: "CREATE",
            category: "DATA",
            userId,
            entity: "ServiceAppointment",
            entityId: appointment.id,
        })

        return { ok: true, appointment }
    } catch (error) {
        // P2034 indica conflito de escrita entre transações concorrentes
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
            return slotUnavailable
        }
        throw error
    }
}

export function listAppointments(userId: string) {
    return prisma.serviceAppointment.findMany({
        where: { userId },
        select: appointmentSelect,
        orderBy: { scheduledAt: "asc" },
    })
}

export function getAppointment(userId: string, id: string) {
    return prisma.serviceAppointment.findFirst({ where: { id, userId }, select: appointmentSelect })
}

export function isCancellable(appointment: { status: AppointmentStatus; scheduledAt: Date }, now = new Date()) {
    return (
        appointment.status === "SCHEDULED" &&
        appointment.scheduledAt.getTime() - now.getTime() >= CANCELLATION_MIN_NOTICE_MS
    )
}

export type CancelAppointmentResult =
    { ok: true; appointment: AppointmentSummary } | { ok: false; error: FormState; status: number }

export async function cancelAppointment(userId: string, id: string): Promise<CancelAppointmentResult> {
    const appointment = await getAppointment(userId, id)
    if (!appointment) {
        return { ok: false, status: 404, error: { formError: "appointments.errors.notFound" } }
    }
    if (!isCancellable(appointment)) {
        return { ok: false, status: 409, error: { formError: "appointments.errors.cannotCancel" } }
    }

    // A condição no status evita cancelar duas vezes em requisições simultâneas
    const { count } = await prisma.serviceAppointment.updateMany({
        where: { id, userId, status: "SCHEDULED" },
        data: { status: "CANCELLED", cancelledAt: new Date() },
    })
    if (count === 0) {
        return { ok: false, status: 409, error: { formError: "appointments.errors.cannotCancel" } }
    }

    await recordAudit({
        action: "UPDATE",
        category: "DATA",
        userId,
        entity: "ServiceAppointment",
        entityId: id,
        metadata: { status: "CANCELLED" },
    })

    const updated = await getAppointment(userId, id)
    return { ok: true, appointment: updated ?? { ...appointment, status: "CANCELLED" } }
}

export type { ServiceType }
