import type { Metadata } from "next"
import Link from "next/link"
import AppointmentForm from "@/_components/appointments/AppointmentForm"
import CustomerPageHeader from "@/_components/CustomerPageHeader"
import { APPOINTMENTS_ROUTE } from "@/_lib/appointments/constants"
import { getBookingWindow } from "@/_lib/appointments/service"
import { requireSession } from "@/_lib/auth/session"
import { listDealerships } from "@/_lib/dealerships/service"
import { t } from "@/_lib/i18n"
import { listVehicles } from "@/_lib/vehicles/service"

export const metadata: Metadata = {
    title: t("appointments.form.title"),
}

export default async function NewAppointment({ searchParams }: PageProps<"/home/appointments/new">) {
    const session = await requireSession()
    const dealershipParam = (await searchParams).dealership
    const [dealerships, vehicles] = await Promise.all([
        listDealerships({ onlyService: true }),
        listVehicles(session.user.id),
    ])

    const dealershipOptions = dealerships.map((dealership) => ({
        id: dealership.id,
        label: `${dealership.name}, ${dealership.city}`,
        ...getBookingWindow(dealership.timeZone),
    }))
    const defaultDealershipId =
        typeof dealershipParam === "string" && dealerships.some((item) => item.id === dealershipParam)
            ? dealershipParam
            : undefined

    return (
        <main className="flex flex-1 flex-col gap-12 px-4 py-12 md:px-8 md:py-20 lg:px-12">
            <CustomerPageHeader
                title={t("appointments.form.title")}
                description={t("appointments.form.description")}
                actions={
                    <Link
                        href={APPOINTMENTS_ROUTE}
                        className="text-sm font-semibold uppercase tracking-widest hover:text-gold transition-fast"
                    >
                        {t("appointments.form.back")}
                    </Link>
                }
            />
            <AppointmentForm
                dealerships={dealershipOptions}
                vehicles={vehicles.map((vehicle) => ({
                    id: vehicle.id,
                    label: [vehicle.nickname ?? vehicle.modelName, vehicle.plate].filter(Boolean).join(", "),
                }))}
                defaultDealershipId={defaultDealershipId}
            />
        </main>
    )
}
