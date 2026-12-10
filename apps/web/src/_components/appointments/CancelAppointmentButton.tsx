"use client"

import { useActionState } from "react"
import FormMessage from "@/_components/auth/FormMessage"
import Button from "@/_components/ui/Button"
import { cancelAppointmentAction } from "@/_lib/appointments/actions"
import type { FormState } from "@/_lib/form-state"
import { t } from "@/_lib/i18n"

const initialState: FormState = {}

export default function CancelAppointmentButton({ appointmentId }: { appointmentId: string }) {
    const [state, formAction, isPending] = useActionState(cancelAppointmentAction, initialState)

    return (
        <form action={formAction} className="flex flex-col gap-2">
            <input type="hidden" name="appointmentId" value={appointmentId} />
            <FormMessage message={state.formError ? t(state.formError) : undefined} />
            <Button type="submit" variant="outline" isLoading={isPending}>
                {t("appointments.cancel")}
            </Button>
        </form>
    )
}
