import type { Metadata } from "next"
import Link from "next/link"
import AuthLayout from "@/_components/auth/AuthLayout"
import FormMessage from "@/_components/auth/FormMessage"
import LoginForm from "@/_components/auth/LoginForm"
import { PASSWORD_RESET_NOTICE_PARAM } from "@/_lib/auth/constants"
import { t } from "@/_lib/i18n"
import { CALLBACK_PARAM, sanitizeCallbackUrl } from "@/_lib/routes"

export const metadata: Metadata = {
    title: t("auth.login.title"),
}

export default async function Login({ searchParams }: PageProps<"/login">) {
    const params = await searchParams
    const callback = params[CALLBACK_PARAM]
    const callbackUrl = typeof callback === "string" ? sanitizeCallbackUrl(callback) : undefined
    const passwordWasReset = params[PASSWORD_RESET_NOTICE_PARAM] === "1"

    return (
        <AuthLayout
            title={t("auth.login.title")}
            description={t("auth.login.description")}
            footer={
                <>
                    <span className="text-white-text/70">{t("auth.login.noAccount")}</span>
                    <Link
                        href="/register"
                        className="font-semibold uppercase tracking-widest hover:text-gold transition-fast"
                    >
                        {t("auth.login.createAccount")}
                    </Link>
                    <Link
                        href="/forgot-password"
                        className="w-full text-white-text/70 underline-offset-4 hover:text-white-text hover:underline transition-fast"
                    >
                        {t("auth.login.forgotPassword")}
                    </Link>
                </>
            }
        >
            {passwordWasReset && <FormMessage variant="success" message={t("auth.resetPassword.success")} />}
            <LoginForm callbackUrl={callbackUrl} />
        </AuthLayout>
    )
}
