import type { Prisma } from "@prisma/client"
import { findModel } from "@lamborghini/catalog"
import { prisma } from "@/_lib/prisma"

export const vehicleSelect = {
    id: true,
    modelSlug: true,
    vin: true,
    nickname: true,
    year: true,
    color: true,
    plate: true,
    mileageKm: true,
    lastServiceAt: true,
    nextServiceDueAt: true,
    latitude: true,
    longitude: true,
    locationUpdatedAt: true,
} as const

type VehicleRecord = Prisma.VehicleGetPayload<{ select: typeof vehicleSelect }>

// Junta os dados do banco com o nome e a imagem do modelo vindos do catálogo
export function toVehicleView(vehicle: VehicleRecord) {
    const model = findModel(vehicle.modelSlug)
    return {
        ...vehicle,
        modelName: model?.name ?? vehicle.modelSlug,
        image: model?.images.configure ?? null,
    }
}

export type VehicleView = ReturnType<typeof toVehicleView>

export async function listVehicles(userId: string) {
    const vehicles = await prisma.vehicle.findMany({
        where: { userId },
        select: vehicleSelect,
        orderBy: { createdAt: "asc" },
    })
    return vehicles.map(toVehicleView)
}

export async function getVehicle(userId: string, id: string) {
    const vehicle = await prisma.vehicle.findFirst({ where: { id, userId }, select: vehicleSelect })
    return vehicle ? toVehicleView(vehicle) : null
}
