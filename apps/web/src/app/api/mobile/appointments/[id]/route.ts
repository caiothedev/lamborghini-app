import { getAppointment } from "@/_lib/appointments/service"
import { errorResponse, getMobileSession, jsonResponse, unauthorizedResponse } from "@/_lib/auth/mobile"

export async function GET(request: Request, { params }: RouteContext<"/api/mobile/appointments/[id]">) {
    const session = await getMobileSession(request)
    if (!session) {
        return unauthorizedResponse()
    }

    const { id } = await params
    const appointment = await getAppointment(session.user.id, id)
    if (!appointment) {
        return errorResponse({ formError: "appointments.errors.notFound" }, 404)
    }

    return jsonResponse({ appointment })
}
