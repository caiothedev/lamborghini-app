import type { TranslationKey } from "@lamborghini/translations"
import type { ServiceTypeValue } from "@lamborghini/validators"
import { apiRequest } from "./api"

// Tipos das respostas da API da área do cliente, as datas chegam como texto ISO

export interface Vehicle {
    id: string
    modelSlug: string
    modelName: string
    vin: string
    nickname: string | null
    year: number
    color: string | null
    plate: string | null
    mileageKm: number
    lastServiceAt: string | null
    nextServiceDueAt: string | null
    latitude: number | null
    longitude: number | null
    locationUpdatedAt: string | null
}

export type AppointmentStatus = "SCHEDULED" | "CANCELLED" | "COMPLETED"

export interface Appointment {
    id: string
    serviceType: ServiceTypeValue
    status: AppointmentStatus
    scheduledAt: string
    notes: string | null
    dealership: { id: string; name: string; city: string; country: string; street: string; timeZone: string }
    vehicle: { id: string; modelSlug: string; nickname: string | null; plate: string | null } | null
}

export function fetchVehicles(token: string) {
    return apiRequest<{ vehicles: Vehicle[] }>("/api/mobile/vehicles", { token })
}

export function fetchAppointments(token: string) {
    return apiRequest<{ appointments: Appointment[] }>("/api/mobile/appointments", { token })
}

export function serviceTypeLabel(type: ServiceTypeValue): TranslationKey {
    return `appointments.serviceTypes.${type}`
}
