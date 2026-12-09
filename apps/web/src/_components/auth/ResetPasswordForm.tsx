"use client"

import { useActionState } from "react"
import Button from "@/_components/ui/Button"
import TextField from "@/_components/ui/TextField"
import { resetPassword } from "@/_lib/auth/actions"
import { RESET_TOKEN_PARAM } from "@/_lib/auth/constants"
import type { AuthFormState } from "@/_lib/auth/form-state"
import { t } from "@/_lib/i18n"
import FormMessage from "./FormMessage"
import { translateError } from "./translate-error"

interface ResetPasswordFormProps {
    token: string
}

const initialState: AuthFormState = {}

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
    const [state, formAction, isPending] = useActionState(resetPassword, initialState)

    return (
        <form action={formAction} noValidate className="flex flex-col gap-6">
            <input type="hidden" name={RESET_TOKEN_PARAM} value={token} />
            <FormMessage message={translateError(state.formError)} />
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
                {t("auth.resetPassword.submit")}
            </Button>
        </form>
    )
}
