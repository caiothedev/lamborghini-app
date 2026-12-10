import { jsonResponse } from "@/_lib/auth/mobile"
import { listUpcomingEvents } from "@/_lib/events/service"

export async function GET() {
    return jsonResponse({ events: await listUpcomingEvents() })
}
