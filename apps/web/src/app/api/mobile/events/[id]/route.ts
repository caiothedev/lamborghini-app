import { errorResponse, jsonResponse } from "@/_lib/auth/mobile"
import { getEvent } from "@/_lib/events/service"

export async function GET(_request: Request, { params }: RouteContext<"/api/mobile/events/[id]">) {
    const { id } = await params
    const event = await getEvent(id)
    if (!event) {
        return errorResponse({ formError: "events.errors.notFound" }, 404)
    }

    return jsonResponse({ event })
}
