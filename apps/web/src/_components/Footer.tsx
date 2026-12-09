import Link from "next/link"
import Logo from "./ui/Logo"
import { t } from "@/_lib/i18n"
import { FOOTER_NAVIGATION } from "@/_lib/navigation"

export default function Footer() {
    const year = new Date().getFullYear()

    return (
        <footer className="flex flex-col gap-12 md:gap-16 bg-background border-t border-middleground px-4 md:px-8 lg:px-12 pt-12 md:pt-16 pb-8 md:pb-10">
            <div className="flex flex-col lg:flex-row lg:justify-between gap-12">
                <div className="flex flex-col gap-4 max-w-2xs">
                    <div aria-label={t("header.home")} className="w-fit">
                        <Logo size={56} />
                    </div>
                    <p className="text-sm text-white-text/70">{t("footer.tagline")}</p>
                </div>
                <nav
                    aria-label={t("footer.label")}
                    className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-10 lg:gap-x-20"
                >
                    {FOOTER_NAVIGATION.map(({ titleKey, links }) => (
                        <section key={titleKey} className="flex flex-col gap-4">
                            <h2 className="text-xs uppercase tracking-widest text-white-subtext">{t(titleKey)}</h2>
                            <ul className="flex flex-col gap-3">
                                {links.map(({ href, labelKey }) => (
                                    <li key={href}>
                                        <Link
                                            href={href}
                                            className="text-sm uppercase tracking-wider text-white-text hover:text-white-subtext focus-visible:text-white-subtext/70 outline-none transition-fast"
                                        >
                                            {t(labelKey)}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </nav>
            </div>
            <div className="pt-8 border-t border-middleground flex flex-col-reverse md:flex-row md:items-end md:justify-between gap-6">
                <div className="flex flex-col gap-1 text-xs text-white-text/50">
                    <p>{t("footer.copyright", { year })}</p>
                    <p>{t("footer.disclaimer")}</p>
                </div>
                <a
                    href="#"
                    className="group w-fit flex flex-row items-center gap-2 text-xs uppercase tracking-widest text-white-text/70 hover:text-white-subtext focus-visible:text-white-subtext outline-none transition-fast"
                >
                    {t("footer.backToTop")}
                    <svg
                        aria-hidden="true"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="-rotate-90 transition-fast group-hover:-translate-y-0.5"
                    >
                        <path d="M16.4133 6L15.5553 6.92298L19.6739 11.3473H2V12.6527H19.6739L15.5541 17.077L16.4145 18L22 12L16.4145 6H16.4133Z" />
                    </svg>
                </a>
            </div>
        </footer>
    )
}
