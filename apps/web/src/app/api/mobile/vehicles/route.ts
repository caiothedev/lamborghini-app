import { getMobileSession, jsonResponse, unauthorizedResponse } from "@/_lib/auth/mobile"
import { listVehicles } from "@/_lib/vehicles/service"

export async function GET(request: Request) {
    const session = await getMobileSession(request)
    if (!session) {
        return unauthorizedResponse()
    }

    return jsonResponse({ vehicles: await listVehicles(session.user.id) })
}
