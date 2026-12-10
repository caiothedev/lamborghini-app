"use client"

import { SERVICE_TYPES } from "@lamborghini/validators"
import { useActionState, useEffect, useState } from "react"
import FormMessage from "@/_components/auth/FormMessage"
import { translateError } from "@/_components/auth/translate-error"
import Button from "@/_components/ui/Button"
import SelectField from "@/_components/ui/SelectField"
import TextAreaField from "@/_components/ui/TextAreaField"
import TextField from "@/_components/ui/TextField"
import { scheduleAppointment } from "@/_lib/appointments/actions"
import type { AppointmentFormState, TimeSlot } from "@/_lib/appointments/service"
import { t } from "@/_lib/i18n"

export interface DealershipOption {
    id: string
    label: string
    minDate: string
    maxDate: string
}

export interface VehicleOption {
    id: string
    label: string
}

interface AppointmentFormProps {
    dealerships: readonly DealershipOption[]
    vehicles: readonly VehicleOption[]
    defaultDealershipId?: string
}

type SlotsState =
    { status: "idle" } | { status: "loading" } | { status: "ready"; slots: TimeSlot[] } | { status: "error" }

interface SlotsResult {
    key: string
    formState: AppointmentFormState
    slots: TimeSlot[] | null
}

const initialState: AppointmentFormState = {}

export default function AppointmentForm({ dealerships, vehicles, defaultDealershipId }: AppointmentFormProps) {
    const [state, formAction, isPending] = useActionState(scheduleAppointment, initialState)
    // Campos controlados, o React limpa campos não controlados depois de cada envio do formulário
    const [dealershipId, setDealershipId] = useState(defaultDealershipId ?? "")
    const [vehicleId, setVehicleId] = useState("")
    const [serviceType, setServiceType] = useState("")
    const [date, setDate] = useState("")
    const [time, setTime] = useState("")
    const [notes, setNotes] = useState("")
    const [slotsResult, setSlotsResult] = useState<SlotsResult | null>(null)

    const dealership = dealerships.find((item) => item.id === dealershipId)

    // Busca os horários sempre que a loja ou a data mudam, e de novo quando o servidor recusa o horário escolhido
    const requestKey = dealershipId && date ? `${dealershipId}|${date}` : null

    useEffect(() => {
        if (!requestKey) {
            return
        }

        const controller = new AbortController()
        const url = `/api/dealerships/${encodeURIComponent(dealershipId)}/slots?date=${encodeURIComponent(date)}`

        fetch(url, { signal: controller.signal })
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error(`Slots request failed with status ${response.status}`)
                }
                const body = (await response.json()) as { slots: TimeSlot[] }
                setSlotsResult({ key: requestKey, formState: state, slots: body.slots })
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    console.error(error)
                    setSlotsResult({ key: requestKey, formState: state, slots: null })
                }
            })

        return () => controller.abort()
    }, [requestKey, dealershipId, date, state])

    // O estado é derivado da última resposta, uma resposta antiga nunca aparece para outra loja ou data
    const slotsState: SlotsState = !requestKey
        ? { status: "idle" }
        : slotsResult?.key !== requestKey || slotsResult.formState !== state
          ? { status: "loading" }
          : slotsResult.slots
            ? { status: "ready", slots: slotsResult.slots }
            : { status: "error" }

    const availableSlots = slotsState.status === "ready" ? slotsState.slots.filter((slot) => slot.available) : []

    return (
        <form action={formAction} noValidate className="flex max-w-2xl flex-col gap-8">
            <FormMessage message={translateError(state.formError)} />
            <SelectField
                label={t("appointments.form.dealership")}
                name="dealershipId"
                value={dealershipId}
                onChange={(event) => {
                    setDealershipId(event.target.value)
                    setTime("")
                }}
                placeholder={t("appointments.form.selectDealership")}
                options={dealerships.map((item) => ({ value: item.id, label: item.label }))}
                required
                error={translateError(state.fieldErrors?.dealershipId)}
            />
            <SelectField
                label={t("appointments.form.service")}
                name="serviceType"
                value={serviceType}
                onChange={(event) => setServiceType(event.target.value)}
                placeholder={t("appointments.form.selectService")}
                options={SERVICE_TYPES.map((type) => ({ value: type, label: t(`appointments.serviceTypes.${type}`) }))}
                required
                error={translateError(state.fieldErrors?.serviceType)}
            />
            <SelectField
                label={t("appointments.form.vehicle")}
                name="vehicleId"
                value={vehicleId}
                onChange={(event) => setVehicleId(event.target.value)}
                placeholder={t("appointments.form.noVehicle")}
                options={vehicles.map((item) => ({ value: item.id, label: item.label }))}
                error={translateError(state.fieldErrors?.vehicleId)}
            />
            <TextField
                label={t("appointments.form.date")}
                name="date"
                type="date"
                value={date}
                min={dealership?.minDate}
                max={dealership?.maxDate}
                onChange={(event) => {
                    setDate(event.target.value)
                    setTime("")
                }}
                required
                error={translateError(state.fieldErrors?.date)}
            />
            <fieldset className="flex flex-col gap-3">
                <legend className="mb-2 text-xs font-semibold uppercase tracking-widest text-white-text/70">
                    {t("appointments.form.time")}
                </legend>
                {slotsState.status === "idle" && (
                    <p className="text-sm text-white-text/70">{t("appointments.form.selectDateFirst")}</p>
                )}
                {slotsState.status === "loading" && (
                    <p role="status" className="text-sm text-white-text/70">
                        {t("appointments.form.loadingSlots")}
                    </p>
                )}
                {slotsState.status === "error" && <FormMessage message={t("auth.errors.unexpected")} />}
                {slotsState.status === "ready" && availableSlots.length === 0 && (
                    <p className="text-sm text-white-text/70">{t("appointments.form.noSlots")}</p>
                )}
                {availableSlots.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                        {availableSlots.map((slot) => (
                            <label
                                key={slot.time}
                                className={`cursor-pointer border px-3 py-2 text-center text-sm font-semibold transition-fast has-focus-visible:ring-2 has-focus-visible:ring-gold ${time === slot.time ? "border-gold bg-gold text-black-text" : "border-white-text/30 hover:border-white-text"}`}
                            >
                                <input
                                    type="radio"
                                    name="time"
                                    value={slot.time}
                                    checked={time === slot.time}
                                    onChange={() => setTime(slot.time)}
                                    className="sr-only"
                                />
                                {slot.time}
                            </label>
                        ))}
                    </div>
                )}
                {state.fieldErrors?.time && (
                    <p role="alert" className="text-sm text-error">
                        {translateError(state.fieldErrors.time)}
                    </p>
                )}
                {slotsState.status === "ready" && availableSlots.length > 0 && (
                    <p className="text-xs text-white-text/50">{t("appointments.form.localTime")}</p>
                )}
            </fieldset>
            <TextAreaField
                label={t("appointments.form.notes")}
                name="notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                error={translateError(state.fieldErrors?.notes)}
            />
            <Button type="submit" isLoading={isPending} className="w-full sm:w-fit">
                {t("appointments.form.submit")}
            </Button>
        </form>
    )
}
