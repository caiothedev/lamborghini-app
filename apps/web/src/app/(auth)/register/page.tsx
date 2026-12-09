import type { Metadata } from "next"
import Link from "next/link"
import AuthLayout from "@/_components/auth/AuthLayout"
import RegisterForm from "@/_components/auth/RegisterForm"
import { t } from "@/_lib/i18n"

export const metadata: Metadata = {
    title: t("auth.register.title"),
}

export default function Register() {
    return (
        <AuthLayout
            title={t("auth.register.title")}
            description={t("auth.register.description")}
            footer={
                <>
                    <span className="text-white-text/70">{t("auth.register.hasAccount")}</span>
                    <Link
                        href="/login"
                        className="font-semibold uppercase tracking-widest hover:text-gold transition-fast"
                    >
                        {t("auth.register.signIn")}
                    </Link>
                </>
            }
        >
            <RegisterForm />
        </AuthLayout>
    )
}
