import { createAppointment, listAppointments } from "@/_lib/appointments/service"
import { errorResponse, getMobileSession, jsonResponse, readTextFields, unauthorizedResponse } from "@/_lib/auth/mobile"

export async function GET(request: Request) {
    const session = await getMobileSession(request)
    if (!session) {
        return unauthorizedResponse()
    }

    return jsonResponse({ appointments: await listAppointments(session.user.id) })
}

export async function POST(request: Request) {
    const session = await getMobileSession(request)
    if (!session) {
        return unauthorizedResponse()
    }

    const body = await readTextFields(request)
    const result = await createAppointment(session.user.id, {
        dealershipId: body.dealershipId,
        vehicleId: body.vehicleId,
        serviceType: body.serviceType,
        date: body.date,
        time: body.time,
        notes: body.notes,
    })

    if (!result.ok) {
        return errorResponse(result.error, result.status)
    }

    return jsonResponse({ appointment: result.appointment }, 201)
}
