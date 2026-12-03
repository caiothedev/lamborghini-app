import type { Metadata } from "next"
import { redirect } from "next/navigation"
import LogoutButton from "@/_components/auth/LogoutButton"
import { SESSION_EXPIRED_ROUTE } from "@/_lib/auth/constants"
import { getCurrentSession } from "@/_lib/auth/session"
import { t } from "@/_lib/i18n"

export const metadata: Metadata = {
    title: t("header.customerArea"),
}

export default async function Home() {
    const session = await getCurrentSession()
    if (!session) {
        redirect(SESSION_EXPIRED_ROUTE)
    }

    return (
        <main className="flex flex-1 flex-col gap-10 px-4 py-12 md:px-8 md:py-20 lg:px-12">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div className="flex flex-col gap-3">
                    <span className="text-xs font-semibold uppercase tracking-widest text-gold">
                        {t("header.customerArea")}
                    </span>
                    <h1 className="title-text text-5xl md:text-7xl">
                        {t("customerArea.greeting", { name: session.user.name.split(" ")[0] })}
                    </h1>
                    <p className="max-w-xl text-white-text/70">{t("customerArea.description")}</p>
                </div>
                <LogoutButton />
            </div>
        </main>
    )
}