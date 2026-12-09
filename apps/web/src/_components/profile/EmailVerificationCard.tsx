"use client"

import { useActionState } from "react"
import FormMessage from "@/_components/auth/FormMessage"
import Button from "@/_components/ui/Button"
import { resendEmailVerification } from "@/_lib/auth/account-actions"
import type { FormState } from "@/_lib/form-state"
import { t } from "@/_lib/i18n"

const initialState: FormState = {}

export default function EmailVerificationCard() {
    const [state, formAction, isPending] = useActionState(resendEmailVerification, initialState)

    return (
        <form action={formAction} className="flex flex-col gap-4">
            <FormMessage message={state.formError ? t(state.formError) : undefined} />
            <FormMessage variant="success" message={state.formSuccess ? t(state.formSuccess) : undefined} />
            <Button type="submit" variant="outline" isLoading={isPending} className="w-full sm:w-fit">
                {t("profile.resendVerification")}
            </Button>
        </form>
    )
}
