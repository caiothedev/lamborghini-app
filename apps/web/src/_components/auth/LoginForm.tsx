"use client"

import { useActionState } from "react"
import Button from "@/_components/ui/Button"
import TextField from "@/_components/ui/TextField"
import { login } from "@/_lib/auth/actions"
import type { AuthFormState } from "@/_lib/auth/form-state"
import { t } from "@/_lib/i18n"
import { CALLBACK_PARAM } from "@/_lib/routes"
import FormMessage from "./FormMessage"
import { translateError } from "./translate-error"

interface LoginFormProps {
    callbackUrl?: string
}

const initialState: AuthFormState = {}

export default function LoginForm({ callbackUrl }: LoginFormProps) {
    const [state, formAction, isPending] = useActionState(login, initialState)

    return (
        <form action={formAction} noValidate className="flex flex-col gap-6">
            {callbackUrl && <input type="hidden" name={CALLBACK_PARAM} value={callbackUrl} />}
            <FormMessage message={translateError(state.formError)} />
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
                autoComplete="current-password"
                required
                error={translateError(state.fieldErrors?.password)}
            />
            <Button type="submit" isLoading={isPending} className="mt-2 w-full">
                {t("auth.login.submit")}
            </Button>
        </form>
    )
}
