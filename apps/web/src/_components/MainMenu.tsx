"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"
import { t } from "@/_lib/i18n"
import { PRIMARY_NAVIGATION, SECONDARY_NAVIGATION, isActiveLink } from "@/_lib/navigation"

export const MAIN_MENU_ID = "main-menu"

interface MainMenuProps {
    isOpen: boolean
    onClose: () => void
}

export default function MainMenu({ isOpen, onClose }: MainMenuProps) {
    const pathname = usePathname()
    const panelRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!isOpen) return

        // Trava a rolagem da página enquanto o menu ocupa a tela
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"

        // Leva o foco para o primeiro link para quem navega pelo teclado
        panelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus()

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose()
                document.getElementById("menu-button")?.focus()
            }
        }

        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.body.style.overflow = previousOverflow
            document.removeEventListener("keydown", handleKeyDown)
        }
    }, [isOpen, onClose])

    return (
        <>
            <div
                aria-hidden="true"
                data-testid="main-menu-overlay"
                onClick={onClose}
                className={`fixed inset-x-0 bottom-0 top-(--header-height) bg-black/60 transition-normal ${isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
            />
            <div
                ref={panelRef}
                id={MAIN_MENU_ID}
                inert={!isOpen}
                className={`fixed bottom-0 left-0 top-(--header-height) w-full md:max-w-md lg:max-w-xl xl:max-w-2xl overflow-y-auto bg-background border-r border-middleground transition-normal ${isOpen ? "translate-x-0 opacity-100" : "-translate-x-full opacity-0"}`}
            >
                <nav
                    aria-label={t("menu.label")}
                    className="min-h-full px-4 md:px-8 lg:px-12 py-8 md:py-10 flex flex-col justify-between gap-12"
                >
                    <ul className="flex flex-col gap-2 md:gap-3">
                        {PRIMARY_NAVIGATION.map(({ href, labelKey }) => {
                            const isActive = isActiveLink(pathname, href)
                            return (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        onClick={onClose}
                                        aria-current={isActive ? "page" : undefined}
                                        className={`group py-1 flex flex-row items-center justify-between gap-4 title-text text-3xl sm:text-4xl lg:text-5xl transition-fast hover:text-gold focus-visible:text-gold outline-none ${isActive ? "text-gold" : "text-white-text"}`}
                                    >
                                        {t(labelKey)}
                                        <svg
                                            aria-hidden="true"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="currentColor"
                                            className="shrink-0 opacity-0 -translate-x-2 transition-fast group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
                                        >
                                            <path d="M16.4133 6L15.5553 6.92298L19.6739 11.3473H2V12.6527H19.6739L15.5541 17.077L16.4145 18L22 12L16.4145 6H16.4133Z" />
                                        </svg>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                    <div className="pt-8 border-t border-middleground grid grid-cols-1 sm:grid-cols-2 gap-8">
                        {SECONDARY_NAVIGATION.map(({ titleKey, links }) => (
                            <section key={titleKey} className="flex flex-col gap-3">
                                <h2 className="text-xs uppercase tracking-widest text-white-subtext">{t(titleKey)}</h2>
                                <ul className="flex flex-col gap-2">
                                    {links.map(({ href, labelKey }) => {
                                        const isActive = isActiveLink(pathname, href)
                                        return (
                                            <li key={href}>
                                                <Link
                                                    href={href}
                                                    onClick={onClose}
                                                    aria-current={isActive ? "page" : undefined}
                                                    className={`text-sm uppercase tracking-wider transition-fast hover:text-white-subtext focus-visible:text-white-subtext/70 outline-none ${isActive ? "text-white-subtext/50" : "text-white-text"}`}
                                                >
                                                    {t(labelKey)}
                                                </Link>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </section>
                        ))}
                    </div>
                </nav>
            </div>
        </>
    )
}
