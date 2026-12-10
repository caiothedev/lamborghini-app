import { isCalendarDate } from "@lamborghini/validators"
import { getAvailableSlots, getBookingWindow } from "@/_lib/appointments/service"
import { errorResponse, jsonResponse } from "@/_lib/auth/mobile"
import { getDealership } from "@/_lib/dealerships/service"

// Horários de atendimento da oficina em um dia, usado pelo formulário do site e pelo app
export async function GET(request: Request, { params }: RouteContext<"/api/mobile/dealerships/[id]/slots">) {
    const { id } = await params
    const date = new URL(request.url).searchParams.get("date") ?? ""

    if (!isCalendarDate(date)) {
        return errorResponse({ fieldErrors: { date: "validation.date.invalid" } }, 400)
    }

    const dealership = await getDealership(id)
    const slots = dealership ? await getAvailableSlots(dealership.id, date) : null
    if (!dealership || !slots) {
        return errorResponse({ formError: "appointments.errors.dealershipNotFound" }, 404)
    }

    return jsonResponse({ date, timeZone: dealership.timeZone, ...getBookingWindow(dealership.timeZone), slots })
}
