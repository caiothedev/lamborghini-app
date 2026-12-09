import type { Metadata } from "next"
import Link from "next/link"
import AuthLayout from "@/_components/auth/AuthLayout"
import ForgotPasswordForm from "@/_components/auth/ForgotPasswordForm"
import { t } from "@/_lib/i18n"
import { LOGIN_ROUTE } from "@/_lib/routes"

export const metadata: Metadata = {
    title: t("auth.forgotPassword.title"),
}

export default function ForgotPassword() {
    return (
        <AuthLayout
            title={t("auth.forgotPassword.title")}
            description={t("auth.forgotPassword.description")}
            footer={
                <>
                    <span className="text-white-text/70">{t("auth.forgotPassword.rememberedPassword")}</span>
                    <Link
                        href={LOGIN_ROUTE}
                        className="font-semibold uppercase tracking-widest hover:text-gold transition-fast"
                    >
                        {t("auth.forgotPassword.backToLogin")}
                    </Link>
                </>
            }
        >
            <ForgotPasswordForm />
        </AuthLayout>
    )
}
