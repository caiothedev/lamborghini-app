import type { Metadata } from "next"
import { Roboto } from "next/font/google"
import localFont from "next/font/local"
import Header from "@/_components/Header"
import LayoutWrapper from "./LayoutWrapper"
import Footer from "@/_components/Footer"
import { locale, t } from "@/_lib/i18n"
import "./globals.css"

const roboto = Roboto({
    variable: "--font-roboto",
    subsets: ["latin"],
    display: "swap",
})

const laMacchina = localFont({
    src: "../../public/font/La Macchina.ttf",
    variable: "--font-la-macchina",
    display: "swap",
})

const lamboType = localFont({
    src: "../../public/font/LamboType.ttf",
    variable: "--font-lambo-type",
    weight: "300",
    display: "swap",
})

const siteUrl = "https://lamborghini.com"

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: {
        default: t("metadata.title"),
        template: "%s | Lamborghini",
    },
    description: t("metadata.description"),
    applicationName: "Lamborghini",
    authors: [{ name: "Caio Oliveira" }],
    creator: "Caio Oliveira",
    publisher: "Lamborghini",
    category: "automotive",
    openGraph: {
        type: "website",
        locale: locale.replace("-", "_"),
        url: "/",
        siteName: "Lamborghini",
        title: t("metadata.title"),
        description: t("metadata.openGraphDescription"),
        images: [
            {
                url: "/og-image.jpg",
                width: 1200,
                height: 630,
                alt: t("metadata.imageAlt"),
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: t("metadata.twitterTitle"),
        description: t("metadata.description"),
        images: ["/og-image.jpg"],
    },
    alternates: {
        canonical: "/",
        languages: {
            [locale]: "/",
        },
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
        },
    },
    icons: {
        icon: "/favicon.ico",
        apple: "/apple-touch-icon.png",
    },
}

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang={locale}
            className={`${roboto.variable} ${laMacchina.variable} ${lamboType.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">
                <Header />
                <LayoutWrapper>{children}</LayoutWrapper>
                <Footer />
            </body>
        </html>
    )
}
