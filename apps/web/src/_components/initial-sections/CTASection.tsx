import Link from "next/link"
import LinkButton from "@/_components/ui/LinkButton"
import { t } from "@/_lib/i18n"

export default function CTASection() {
    return (
        <section
            id="cta-initial"
            aria-labelledby="cta-initial-title"
            className="flex flex-col gap-10 bg-background px-4 py-16 md:flex-row md:items-end md:justify-between md:px-8 md:py-24 lg:px-12"
        >
            <div className="flex max-w-3xl flex-col gap-4">
                <span className="text-xs font-semibold uppercase tracking-widest text-gold md:text-sm">
                    {t("home.cta.eyebrow")}
                </span>
                <h2 id="cta-initial-title" className="title-text text-5xl md:text-7xl">
                    {t("home.cta.title")}
                </h2>
                <p className="max-w-xl text-white-text/70">
                    {t("home.cta.description")}
                </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                    href="/register"
                    className="flex flex-row items-center justify-center gap-2 bg-gold px-6 py-3 text-sm font-semibold uppercase tracking-widest text-black-text outline-none transition-fast hover:bg-dark-gold focus-visible:bg-dark-gold"
                >
                    {t("home.cta.primary")}
                    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M16.4133 6L15.5553 6.92298L19.6739 11.3473H2V12.6527H19.6739L15.5541 17.077L16.4145 18L22 12L16.4145 6H16.4133Z" />
                    </svg>
                </Link>
                <LinkButton href="/login">
                    {t("home.cta.secondary")}
                </LinkButton>
            </div>
        </section>
    )
}