import type { Metadata } from "next"
import LogoutButton from "@/_components/auth/LogoutButton"
import CustomerPageHeader from "@/_components/CustomerPageHeader"
import EmailVerificationCard from "@/_components/profile/EmailVerificationCard"
import ProfileSection from "@/_components/profile/ProfileSection"
import TwoFactorSection from "@/_components/profile/TwoFactorSection"
import { requireSession } from "@/_lib/auth/session"
import { t } from "@/_lib/i18n"

export const metadata: Metadata = {
    title: t("profile.title"),
}

export default async function Profile() {
    const { user } = await requireSession()

    return (
        <main className="flex flex-1 flex-col gap-12 px-4 py-12 md:px-8 md:py-20 lg:px-12">
            <CustomerPageHeader
                title={t("profile.title")}
                description={t("profile.description")}
                actions={<LogoutButton />}
            />

            <ProfileSection id="profile-account" title={t("profile.account")}>
                <dl className="grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <dt className="text-xs font-semibold uppercase tracking-widest text-white-text/70">
                            {t("auth.fields.name")}
                        </dt>
                        <dd>{user.name}</dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt className="text-xs font-semibold uppercase tracking-widest text-white-text/70">
                            {t("auth.fields.email")}
                        </dt>
                        <dd className="flex flex-col gap-1">
                            <span className="break-all">{user.email}</span>
                            <span
                                data-testid="email-status"
                                className={`text-xs font-semibold uppercase tracking-widest ${user.emailVerified ? "text-gold" : "text-error"}`}
                            >
                                {t(user.emailVerified ? "profile.emailVerified" : "profile.emailNotVerified")}
                            </span>
                        </dd>
                    </div>
                </dl>
                {!user.emailVerified && <EmailVerificationCard />}
            </ProfileSection>

            <ProfileSection id="profile-security" title={t("twoFactor.title")} description={t("twoFactor.description")}>
                <p
                    data-testid="two-factor-status"
                    className={`text-xs font-semibold uppercase tracking-widest ${user.twoFactorEnabled ? "text-gold" : "text-white-text/70"}`}
                >
                    {t(user.twoFactorEnabled ? "twoFactor.enabled" : "twoFactor.disabled")}
                </p>
                <TwoFactorSection userId={user.id} isEnabled={user.twoFactorEnabled} />
            </ProfileSection>
        </main>
    )
}
