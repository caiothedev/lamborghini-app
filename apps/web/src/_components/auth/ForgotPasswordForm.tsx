"use client"

import { useActionState } from "react"
import Button from "@/_components/ui/Button"
import TextField from "@/_components/ui/TextField"
import { forgotPassword } from "@/_lib/auth/actions"
import type { AuthFormState } from "@/_lib/auth/form-state"
import { t } from "@/_lib/i18n"
import FormMessage from "./FormMessage"
import { translateError } from "./translate-error"

const initialState: AuthFormState = {}

export default function ForgotPasswordForm() {
    const [state, formAction, isPending] = useActionState(forgotPassword, initialState)

    // Depois do envio o formulário some para o usuário não reenviar o pedido sem querer
    if (state.formSuccess) {
        return <FormMessage variant="success" message={t(state.formSuccess)} />
    }

    return (
        <form action={formAction} noValidate className="flex flex-col gap-6">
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
            <Button type="submit" isLoading={isPending} className="mt-2 w-full">
                {t("auth.forgotPassword.submit")}
            </Button>
        </form>
    )
}
