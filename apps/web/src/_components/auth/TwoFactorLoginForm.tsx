"use client"

import Link from "next/link"
import { useActionState } from "react"
import Button from "@/_components/ui/Button"
import TextField from "@/_components/ui/TextField"
import { verifyTwoFactorLogin } from "@/_lib/auth/actions"
import type { TwoFactorFormState } from "@/_lib/auth/two-factor"
import { t } from "@/_lib/i18n"
import { CALLBACK_PARAM, LOGIN_ROUTE } from "@/_lib/routes"
import FormMessage from "./FormMessage"
import { translateError } from "./translate-error"

interface TwoFactorLoginFormProps {
    callbackUrl?: string
}

const initialState: TwoFactorFormState = {}

export default function TwoFactorLoginForm({ callbackUrl }: TwoFactorLoginFormProps) {
    const [state, formAction, isPending] = useActionState(verifyTwoFactorLogin, initialState)

    // Sem desafio válido não adianta tentar outro código, o usuário precisa entrar de novo
    if (state.formError) {
        return (
            <div className="flex flex-col gap-6">
                <FormMessage message={translateError(state.formError)} />
                <Link
                    href={LOGIN_ROUTE}
                    className="inline-flex items-center justify-center border border-white-text px-6 py-3 text-sm font-semibold uppercase tracking-widest hover:bg-white-background hover:text-black-text transition-fast"
                >
                    {t("auth.forgotPassword.backToLogin")}
                </Link>
            </div>
        )
    }

    return (
        <form action={formAction} noValidate className="flex flex-col gap-6">
            {callbackUrl && <input type="hidden" name={CALLBACK_PARAM} value={callbackUrl} />}
            <TextField
                label={t("twoFactor.code")}
                name="code"
                inputMode="text"
                autoComplete="one-time-code"
                autoCapitalize="characters"
                autoFocus
                required
                error={translateError(state.fieldErrors?.code)}
            />
            <Button type="submit" isLoading={isPending} className="mt-2 w-full">
                {t("twoFactor.login.submit")}
            </Button>
        </form>
    )
}
