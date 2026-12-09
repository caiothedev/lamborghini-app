"use client"

import { useActionState } from "react"
import Button from "@/_components/ui/Button"
import TextField from "@/_components/ui/TextField"
import { register } from "@/_lib/auth/actions"
import type { AuthFormState } from "@/_lib/auth/form-state"
import { t } from "@/_lib/i18n"
import FormMessage from "./FormMessage"
import { translateError } from "./translate-error"

const initialState: AuthFormState = {}

export default function RegisterForm() {
    const [state, formAction, isPending] = useActionState(register, initialState)

    return (
        <form action={formAction} noValidate className="flex flex-col gap-6">
            <FormMessage message={translateError(state.formError)} />
            <TextField
                label={t("auth.fields.name")}
                name="name"
                autoComplete="name"
                required
                defaultValue={state.values?.name}
                error={translateError(state.fieldErrors?.name)}
            />
            <TextField
                label={t("auth.fields.email")}
                name="email"
                type="email"
                autoComplete="email"
                required
                defaultValue={state.values?.email}
                error={translateError(state.fieldErrors?.email)}
            />
            <TextField
                label={t("auth.fields.password")}
                name="password"
                type="password"
                autoComplete="new-password"
                required
                error={translateError(state.fieldErrors?.password)}
            />
            <TextField
                label={t("auth.fields.confirmPassword")}
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                error={translateError(state.fieldErrors?.confirmPassword)}
            />
            <Button type="submit" isLoading={isPending} className="mt-2 w-full">
                {t("auth.register.submit")}
            </Button>
        </form>
    )
}
