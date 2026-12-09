"use client"

import { useActionState } from "react"
import FormMessage from "@/_components/auth/FormMessage"
import { translateError } from "@/_components/auth/translate-error"
import Button from "@/_components/ui/Button"
import LinkButton from "@/_components/ui/LinkButton"
import TextField from "@/_components/ui/TextField"
import { completeTwoFactorSetup } from "@/_lib/auth/account-actions"
import type { TwoFactorFormState } from "@/_lib/auth/two-factor"
import { t } from "@/_lib/i18n"

const initialState: TwoFactorFormState = {}

export default function TwoFactorSetupForm() {
    const [state, formAction, isPending] = useActionState(completeTwoFactorSetup, initialState)

    // Os códigos aparecem uma única vez, depois de sair desta tela não é possível vê-los de novo
    if (state.recoveryCodes) {
        return (
            <div className="flex flex-col gap-6">
                <FormMessage variant="success" message={state.formSuccess ? t(state.formSuccess) : undefined} />
                <div className="flex flex-col gap-3">
                    <h3 className="text-sm font-semibold uppercase tracking-widest">{t("twoFactor.recoveryTitle")}</h3>
                    <p className="text-sm text-white-text/70">{t("twoFactor.recoveryDescription")}</p>
                    <ul
                        data-testid="recovery-codes"
                        className="grid grid-cols-2 gap-2 border border-white-text/10 bg-foreground p-4 font-mono text-sm"
                    >
                        {state.recoveryCodes.map((code) => (
                            <li key={code}>{code}</li>
                        ))}
                    </ul>
                </div>
                <LinkButton href="/home/profile" className="w-full sm:w-fit">
                    {t("twoFactor.done")}
                </LinkButton>
            </div>
        )
    }

    return (
        <form action={formAction} noValidate className="flex flex-col gap-6">
            <FormMessage message={translateError(state.formError)} />
            <TextField
                label={t("twoFactor.code")}
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                error={translateError(state.fieldErrors?.code)}
            />
            <Button type="submit" isLoading={isPending} className="w-full sm:w-fit">
                {t("twoFactor.confirm")}
            </Button>
        </form>
    )
}
