import type { Metadata } from "next"
import Link from "next/link"
import AuthLayout from "@/_components/auth/AuthLayout"
import ResetPasswordForm from "@/_components/auth/ResetPasswordForm"
import LinkButton from "@/_components/ui/LinkButton"
import { RESET_TOKEN_PARAM } from "@/_lib/auth/constants"
import { findValidResetToken } from "@/_lib/auth/password-reset"
import { t } from "@/_lib/i18n"
import { LOGIN_ROUTE } from "@/_lib/routes"

export const metadata: Metadata = {
    title: t("auth.resetPassword.title"),
    // O token viaja na URL, a página não deve ser indexada nem vazar o link pelo referer
    robots: { index: false, follow: false },
    referrer: "no-referrer",
}

export default async function ResetPassword({ searchParams }: PageProps<"/reset-password">) {
    const param = (await searchParams)[RESET_TOKEN_PARAM]
    const token = typeof param === "string" ? param : undefined
    const isValid = Boolean(await findValidResetToken(token))

    const footer = (
        <Link href={LOGIN_ROUTE} className="font-semibold uppercase tracking-widest hover:text-gold transition-fast">
            {t("auth.forgotPassword.backToLogin")}
        </Link>
    )

    if (!token || !isValid) {
        return (
            <AuthLayout
                title={t("auth.resetPassword.invalidTitle")}
                description={t("auth.resetPassword.invalidDescription")}
                footer={footer}
            >
                <LinkButton href="/forgot-password" className="w-full">
                    {t("auth.resetPassword.requestNewLink")}
                </LinkButton>
            </AuthLayout>
        )
    }

    return (
        <AuthLayout
            title={t("auth.resetPassword.title")}
            description={t("auth.resetPassword.description")}
            footer={footer}
        >
            <ResetPasswordForm token={token} />
        </AuthLayout>
    )
}
