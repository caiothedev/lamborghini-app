"use client"

import Link from "next/link"
import Logo from "./ui/Logo"
import ProfileAvatar from "./ui/ProfileAvatar"
import MainMenu, { MAIN_MENU_ID } from "./MainMenu"
import { usePathname } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { t } from "@/_lib/i18n"

const HERO_SELECTOR = "[data-hero]"

export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isOverHero, setIsOverHero] = useState(false)
    const headerRef = useRef<HTMLElement>(null)
    const pathname = usePathname()

    useEffect(() => {
        const hero = document.querySelector(HERO_SELECTOR)
        const headerHeight = headerRef.current?.offsetHeight ?? 0

        if (!hero || typeof IntersectionObserver === "undefined") return

        // Considera a hero "ativa" enquanto alguma parte dela aparece abaixo do header
        const observer = new IntersectionObserver(([entry]) => setIsOverHero(entry.isIntersecting), {
            rootMargin: `-${headerHeight}px 0px 0px 0px`,
            threshold: 0,
        })

        observer.observe(hero)

        // Ao trocar de página o header volta a ser sólido até a nova hero ser observada
        return () => {
            observer.disconnect()
            setIsOverHero(false)
        }
    }, [pathname])

    const isTransparent = isOverHero && !isMenuOpen
    const closeMenu = useCallback(() => setIsMenuOpen(false), [])

    return (
        <header
            ref={headerRef}
            data-transparent={isTransparent}
            className={`fixed inset-x-0 top-0 z-50 h-(--header-height) px-4 md:px-8 lg:px-12 flex flex-row items-center justify-center transition-normal ${isTransparent ? "bg-transparent" : "bg-background"}`}
        >
            <div
                aria-hidden="true"
                className={`absolute inset-0 -z-10 pointer-events-none bg-linear-to-b from-black/60 to-transparent transition-normal ${isTransparent ? "opacity-100" : "opacity-0"}`}
            />
            <nav className="w-full flex flex-row items-center gap-3 md:gap-5 lg:gap-6">
                <div className="w-[33%] flex flex-row items-center justify-start">
                    <button
                        type="button"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-expanded={isMenuOpen}
                        aria-controls={MAIN_MENU_ID}
                        aria-label={t(isMenuOpen ? "header.closeMenu" : "header.openMenu")}
                        id="menu-button"
                        className="p-2 flex flex-row items-center justify-center gap-2 rounded-lg hover:bg-middleground transition-fast"
                    >
                        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="var(--white-text)">
                            <path
                                d={isMenuOpen ? "M5 5L19 19" : "M2 5H22"}
                                stroke="var(--white-text)"
                                strokeWidth="1.5"
                            />
                            <path
                                d={isMenuOpen ? "M12 12L12 12" : "M2 12H22"}
                                stroke="var(--white-text)"
                                strokeWidth="1.5"
                            />
                            <path
                                d={isMenuOpen ? "M19 5L5 19" : "M2 19H22"}
                                stroke="var(--white-text)"
                                strokeWidth="1.5"
                            />
                        </svg>
                        <span className="uppercase">{t("header.menu")}</span>
                    </button>
                </div>
                <div className="w-[33%] flex items-center justify-center">
                    <Link
                        href="/"
                        aria-label={t("header.home")}
                        className="size-18 p-2 flex items-center justify-center active:scale-98 transition-fast"
                    >
                        <Logo />
                    </Link>
                </div>
                <div className="w-[33%] flex items-center justify-end gap-3 md:gap-5">
                    <Link
                        href="/search"
                        id="search-button"
                        aria-label={t("header.search")}
                        className="p-2 flex items-center justify-center rounded-lg transition-fast"
                    >
                        <svg
                            aria-hidden="true"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            strokeWidth="1"
                            stroke="var(--white-text)"
                        >
                            <path d="M14 2C9.58905 2 6.00005 5.589 6.00005 10C6.00005 12.043 6.77005 13.91 8.03605 15.325L2.14905 21.145L2.85205 21.855L8.74705 16.028C10.2009 17.3007 12.0678 18.0015 14 18C18.411 18 22 14.411 22 10C22 5.589 18.411 2 14 2ZM14 17C10.14 17 7.00005 13.86 7.00005 10C7.00005 6.14 10.14 3 14 3C17.86 3 21 6.14 21 10C21 13.86 17.86 17 14 17Z" />
                        </svg>
                    </Link>
                    <Link href="/home" id="auth-button" aria-label={t("header.customerArea")}>
                        <ProfileAvatar size={30} />
                    </Link>
                </div>
            </nav>
            <MainMenu isOpen={isMenuOpen} onClose={closeMenu} />
        </header>
    )
}
