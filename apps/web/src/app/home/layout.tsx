import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { SESSION_EXPIRED_ROUTE } from "@/_lib/auth/constants"
import { getCurrentSession } from "@/_lib/auth/session"

export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
        googleBot: {
            index: false,
            follow: false,
        },
    },
}

export default async function HomeLayout({ children }: LayoutProps<"/home">) {
    const session = await getCurrentSession()
    if (!session) {
        redirect(SESSION_EXPIRED_ROUTE)
    }

    return <>{children}</>
}