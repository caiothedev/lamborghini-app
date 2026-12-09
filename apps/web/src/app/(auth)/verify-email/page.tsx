import type { Metadata } from "next"
import Link from "next/link"
import AuthLayout from "@/_components/auth/AuthLayout"
import FormMessage from "@/_components/auth/FormMessage"
import VerifyEmailForm from "@/_components/auth/VerifyEmailForm"
import LinkButton from "@/_components/ui/LinkButton"
import { VERIFY_STATUS_PARAM, VERIFY_STATUS_SUCCESS, VERIFY_TOKEN_PARAM } from "@/_lib/auth/constants"
import { findValidVerificationToken } from "@/_lib/auth/email-verification"
import { t } from "@/_lib/i18n"
import { AUTHENTICATED_HOME_ROUTE } from "@/_lib/routes"

export const metadata: Metadata = {
    title: t("emailVerification.title"),
    // O token viaja na URL, a página não deve ser indexada nem vazar o link pelo referer
    robots: { index: false, follow: false },
    referrer: "no-referrer",
}

// A confirmação acontece em um botão, e não ao abrir o link, para que leitores de e-mail não consumam o token sozinhos
export default async function VerifyEmail({ searchParams }: PageProps<"/verify-email">) {
    const params = await searchParams
    const param = params[VERIFY_TOKEN_PARAM]
    const token = typeof param === "string" ? param : undefined

    const footer = (
        <Link href="/" className="font-semibold uppercase tracking-widest hover:text-gold transition-fast">
            {t("common.backHome")}
        </Link>
    )

    if (params[VERIFY_STATUS_PARAM] === VERIFY_STATUS_SUCCESS) {
        return (
            <AuthLayout
                title={t("emailVerification.title")}
                description={t("emailVerification.description")}
                footer={footer}
            >
                <FormMessage variant="success" message={t("emailVerification.success")} />
                <LinkButton href={AUTHENTICATED_HOME_ROUTE} className="w-full">
                    {t("emailVerification.continue")}
                </LinkButton>
            </AuthLayout>
        )
    }

    const isValid = Boolean(await findValidVerificationToken(token))

    if (!token || !isValid) {
        return (
            <AuthLayout
                title={t("emailVerification.invalidTitle")}
                description={t("emailVerification.invalidDescription")}
                footer={footer}
            >
                {null}
            </AuthLayout>
        )
    }

    return (
        <AuthLayout
            title={t("emailVerification.title")}
            description={t("emailVerification.description")}
            footer={footer}
        >
            <VerifyEmailForm token={token} />
        </AuthLayout>
    )
}
