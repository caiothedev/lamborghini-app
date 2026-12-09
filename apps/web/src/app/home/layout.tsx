import type { Metadata } from "next"
import { requireSession } from "@/_lib/auth/session"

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
    await requireSession()

    return <>{children}</>
}
