import { cancelAppointment } from "@/_lib/appointments/service"
import { errorResponse, getMobileSession, jsonResponse, unauthorizedResponse } from "@/_lib/auth/mobile"

export async function POST(request: Request, { params }: RouteContext<"/api/mobile/appointments/[id]/cancel">) {
    const session = await getMobileSession(request)
    if (!session) {
        return unauthorizedResponse()
    }

    const { id } = await params
    const result = await cancelAppointment(session.user.id, id)
    if (!result.ok) {
        return errorResponse(result.error, result.status)
    }

    return jsonResponse({ appointment: result.appointment })
}
