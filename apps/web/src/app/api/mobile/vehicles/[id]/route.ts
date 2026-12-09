import { errorResponse, getMobileSession, jsonResponse, unauthorizedResponse } from "@/_lib/auth/mobile"
import { getVehicle } from "@/_lib/vehicles/service"

export async function GET(request: Request, { params }: RouteContext<"/api/mobile/vehicles/[id]">) {
    const session = await getMobileSession(request)
    if (!session) {
        return unauthorizedResponse()
    }

    const { id } = await params
    const vehicle = await getVehicle(session.user.id, id)
    if (!vehicle) {
        return errorResponse({ formError: "vehicles.errors.notFound" }, 404)
    }

    return jsonResponse({ vehicle })
}
