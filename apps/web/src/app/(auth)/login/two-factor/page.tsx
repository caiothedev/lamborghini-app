import type { Metadata } from "next"
import { cookies } from "next/headers"
import Link from "next/link"
import AuthLayout from "@/_components/auth/AuthLayout"
import FormMessage from "@/_components/auth/FormMessage"
import TwoFactorLoginForm from "@/_components/auth/TwoFactorLoginForm"
import LinkButton from "@/_components/ui/LinkButton"
import { TWO_FACTOR_CHALLENGE_COOKIE } from "@/_lib/auth/constants"
import { hasValidTwoFactorChallenge } from "@/_lib/auth/two-factor"
import { t } from "@/_lib/i18n"
import { CALLBACK_PARAM, LOGIN_ROUTE, sanitizeCallbackUrl } from "@/_lib/routes"

export const metadata: Metadata = {
    title: t("twoFactor.login.title"),
    robots: { index: false, follow: false },
}

export default async function TwoFactorLogin({ searchParams }: PageProps<"/login/two-factor">) {
    const callback = (await searchParams)[CALLBACK_PARAM]
    const callbackUrl = typeof callback === "string" ? sanitizeCallbackUrl(callback) : undefined
    const cookieStore = await cookies()
    const isValid = await hasValidTwoFactorChallenge(cookieStore.get(TWO_FACTOR_CHALLENGE_COOKIE)?.value)

    const footer = (
        <Link href={LOGIN_ROUTE} className="font-semibold uppercase tracking-widest hover:text-gold transition-fast">
            {t("auth.forgotPassword.backToLogin")}
        </Link>
    )

    return (
        <AuthLayout title={t("twoFactor.login.title")} description={t("twoFactor.login.description")} footer={footer}>
            {isValid ? (
                <TwoFactorLoginForm callbackUrl={callbackUrl} />
            ) : (
                <div className="flex flex-col gap-6">
                    <FormMessage message={t("twoFactor.errors.expired")} />
                    <LinkButton href={LOGIN_ROUTE} className="w-full">
                        {t("auth.login.submit")}
                    </LinkButton>
                </div>
            )}
        </AuthLayout>
    )
}
