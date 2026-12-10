import { errorResponse, jsonResponse } from "@/_lib/auth/mobile"
import { getDealership } from "@/_lib/dealerships/service"

export async function GET(_request: Request, { params }: RouteContext<"/api/mobile/dealerships/[id]">) {
    const { id } = await params
    const dealership = await getDealership(id)
    if (!dealership) {
        return errorResponse({ formError: "dealerships.errors.notFound" }, 404)
    }

    return jsonResponse({ dealership })
}
