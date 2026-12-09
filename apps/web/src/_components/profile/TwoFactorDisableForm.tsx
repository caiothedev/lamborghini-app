"use client"

import { useActionState } from "react"
import FormMessage from "@/_components/auth/FormMessage"
import { translateError } from "@/_components/auth/translate-error"
import Button from "@/_components/ui/Button"
import TextField from "@/_components/ui/TextField"
import { turnOffTwoFactor } from "@/_lib/auth/account-actions"
import type { TwoFactorFormState } from "@/_lib/auth/two-factor"
import { t } from "@/_lib/i18n"

const initialState: TwoFactorFormState = {}

export default function TwoFactorDisableForm() {
    const [state, formAction, isPending] = useActionState(turnOffTwoFactor, initialState)

    return (
        <form action={formAction} noValidate className="flex flex-col gap-6">
            <p className="text-sm text-white-text/70">{t("twoFactor.disableDescription")}</p>
            <FormMessage message={translateError(state.formError)} />
            <TextField
                label={t("auth.fields.password")}
                name="password"
                type="password"
                autoComplete="current-password"
                required
                error={translateError(state.fieldErrors?.password)}
            />
            <TextField
                label={t("twoFactor.code")}
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                error={translateError(state.fieldErrors?.code)}
            />
            <Button type="submit" variant="outline" isLoading={isPending} className="w-full sm:w-fit">
                {t("twoFactor.disable")}
            </Button>
        </form>
    )
}
