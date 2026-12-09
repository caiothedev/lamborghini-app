"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { requireSession } from "@/_lib/auth/session"
import { readText } from "@/_lib/auth/form-state"
import type { FormState } from "@/_lib/form-state"
import { APPOINTMENTS_ROUTE, APPOINTMENT_CREATED_PARAM } from "./constants"
import { cancelAppointment, createAppointment, type AppointmentFormState } from "./service"

export async function scheduleAppointment(
    _previous: AppointmentFormState,
    formData: FormData,
): Promise<AppointmentFormState> {
    const session = await requireSession()
    const result = await createAppointment(session.user.id, {
        dealershipId: readText(formData, "dealershipId"),
        vehicleId: readText(formData, "vehicleId"),
        serviceType: readText(formData, "serviceType"),
        date: readText(formData, "date"),
        time: readText(formData, "time"),
        notes: readText(formData, "notes"),
    })

    if (!result.ok) {
        return result.error
    }

    revalidatePath(APPOINTMENTS_ROUTE)
    redirect(`${APPOINTMENTS_ROUTE}?${APPOINTMENT_CREATED_PARAM}=1`)
}

export async function cancelAppointmentAction(_previous: FormState, formData: FormData): Promise<FormState> {
    const session = await requireSession()
    const result = await cancelAppointment(session.user.id, readText(formData, "appointmentId") ?? "")

    if (!result.ok) {
        return result.error
    }

    revalidatePath(APPOINTMENTS_ROUTE)
    return { formSuccess: "appointments.cancelled" }
}
