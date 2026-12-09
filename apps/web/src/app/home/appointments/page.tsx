import type { Metadata } from "next"
import Link from "next/link"
import CancelAppointmentButton from "@/_components/appointments/CancelAppointmentButton"
import FormMessage from "@/_components/auth/FormMessage"
import CustomerPageHeader from "@/_components/CustomerPageHeader"
import { APPOINTMENT_CREATED_PARAM, NEW_APPOINTMENT_ROUTE } from "@/_lib/appointments/constants"
import { isCancellable, listAppointments, type AppointmentSummary } from "@/_lib/appointments/service"
import { requireSession } from "@/_lib/auth/session"
import { formatDateTime, t } from "@/_lib/i18n"
import { findModel } from "@lamborghini/catalog"

export const metadata: Metadata = {
    title: t("appointments.title"),
}

function AppointmentCard({ appointment, now }: { appointment: AppointmentSummary; now: Date }) {
    const vehicleName = appointment.vehicle
        ? (appointment.vehicle.nickname ??
          findModel(appointment.vehicle.modelSlug)?.name ??
          appointment.vehicle.modelSlug)
        : null

    return (
        <li
            data-testid="appointment"
            className="flex flex-col gap-4 border border-white-text/10 bg-foreground p-6 md:flex-row md:items-center md:justify-between"
        >
            <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-widest text-gold">
                    {t(`appointments.status.${appointment.status}`)}
                </span>
                <h3 className="title-text text-2xl">{t(`appointments.serviceTypes.${appointment.serviceType}`)}</h3>
                <p className="text-white-text/70">
                    {formatDateTime(appointment.scheduledAt, appointment.dealership.timeZone)}
                </p>
                <p className="text-sm text-white-text/70">
                    {appointment.dealership.name}, {appointment.dealership.street}, {appointment.dealership.city}
                </p>
                {vehicleName && <p className="text-sm text-white-text/70">{vehicleName}</p>}
            </div>
            {isCancellable(appointment, now) && <CancelAppointmentButton appointmentId={appointment.id} />}
        </li>
    )
}

export default async function Appointments({ searchParams }: PageProps<"/home/appointments">) {
    const session = await requireSession()
    const created = (await searchParams)[APPOINTMENT_CREATED_PARAM] === "1"
    const appointments = await listAppointments(session.user.id)
    const now = new Date()

    const upcoming = appointments.filter((item) => item.status === "SCHEDULED" && item.scheduledAt >= now)
    const history = appointments.filter((item) => !upcoming.includes(item)).reverse()

    return (
        <main className="flex flex-1 flex-col gap-12 px-4 py-12 md:px-8 md:py-20 lg:px-12">
            <CustomerPageHeader
                title={t("appointments.title")}
                description={t("appointments.description")}
                actions={
                    <Link
                        href={NEW_APPOINTMENT_ROUTE}
                        className="flex flex-row items-center justify-center gap-2 bg-gold px-6 py-3 text-sm font-semibold uppercase tracking-widest text-black-text transition-fast hover:bg-dark-gold"
                    >
                        {t("appointments.new")}
                    </Link>
                }
            />

            {created && <FormMessage variant="success" message={t("appointments.form.success")} />}

            <section aria-labelledby="appointments-upcoming" className="flex flex-col gap-6">
                <h2 id="appointments-upcoming" className="title-text text-3xl">
                    {t("appointments.upcoming")}
                </h2>
                {upcoming.length === 0 ? (
                    <p className="text-white-text/70">{t("appointments.empty")}</p>
                ) : (
                    <ul className="flex flex-col gap-4">
                        {upcoming.map((appointment) => (
                            <AppointmentCard key={appointment.id} appointment={appointment} now={now} />
                        ))}
                    </ul>
                )}
            </section>

            {history.length > 0 && (
                <section aria-labelledby="appointments-history" className="flex flex-col gap-6">
                    <h2 id="appointments-history" className="title-text text-3xl">
                        {t("appointments.history")}
                    </h2>
                    <ul className="flex flex-col gap-4">
                        {history.map((appointment) => (
                            <AppointmentCard key={appointment.id} appointment={appointment} now={now} />
                        ))}
                    </ul>
                </section>
            )}
        </main>
    )
}
