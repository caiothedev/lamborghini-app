"use client"

import { useActionState } from "react"
import Button from "@/_components/ui/Button"
import { confirmEmail } from "@/_lib/auth/account-actions"
import { VERIFY_TOKEN_PARAM } from "@/_lib/auth/constants"
import type { FormState } from "@/_lib/form-state"
import { t } from "@/_lib/i18n"
import FormMessage from "./FormMessage"

const initialState: FormState = {}

export default function VerifyEmailForm({ token }: { token: string }) {
    const [state, formAction, isPending] = useActionState(confirmEmail, initialState)

    return (
        <form action={formAction} className="flex flex-col gap-6">
            <FormMessage message={state.formError ? t(state.formError) : undefined} />
            <input type="hidden" name={VERIFY_TOKEN_PARAM} value={token} />
            <Button type="submit" isLoading={isPending} className="w-full">
                {t("emailVerification.submit")}
            </Button>
        </form>
    )
}
