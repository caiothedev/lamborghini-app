import { jsonResponse } from "@/_lib/auth/mobile"
import { isValidCoordinates, listDealerships } from "@/_lib/dealerships/service"

function readNumber(value: string | null) {
    return value === null || value.trim() === "" ? undefined : Number(value)
}

// Pública, aceita ?q= para busca e ?lat=&lng= para ordenar pela distância
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const coordinates = {
        latitude: readNumber(searchParams.get("lat")),
        longitude: readNumber(searchParams.get("lng")),
    }

    const dealerships = await listDealerships({
        query: searchParams.get("q") ?? undefined,
        near: isValidCoordinates(coordinates) ? coordinates : undefined,
        onlyService: searchParams.get("service") === "1",
    })

    return jsonResponse({ dealerships })
}
