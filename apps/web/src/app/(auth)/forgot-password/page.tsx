import type { Metadata } from "next"
import Link from "next/link"
import AuthLayout from "@/_components/auth/AuthLayout"
import ForgotPasswordForm from "@/_components/auth/ForgotPasswordForm"
import { t } from "@/_lib/i18n"

export const metadata: Metadata = {
    title: t("auth.forgotPassoword.title"),
}

export default function ForgotPassword() {
    return (
        <AuthLayout
            title={t("auth.forgotPassoword.title")}
            description={t("auth.forgotPassoword.description")}
            footer={
                <>
                    
                </>
            }
        >
            <ForgotPasswordForm callbackUrl={callbackUrl} />
        </AuthLayout>
    )
}