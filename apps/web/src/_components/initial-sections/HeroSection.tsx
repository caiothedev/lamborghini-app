import Link from "next/link"
import { FEATURED_MODEL_SLUG, getModel } from "@lamborghini/catalog"
import { t } from "@/_lib/i18n"

const featuredModel = getModel(FEATURED_MODEL_SLUG)

export default function HeroSection() {
    return (
        <section
            data-hero
            id="hero"
            aria-labelledby="hero-title"
            className="relative flex flex-col justify-end h-[100vh] w-full overflow-hidden px-4 md:px-8 lg:px-12 py-8 md:py-10"
        >
            <video
                className="absolute inset-0 h-full w-full object-cover"
                src={`/hero/${featuredModel.slug}.mp4`}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-hidden="true"
            />
            <div className="relative z-10 flex flex-row items-center justify-between">
                <div className="flex flex-col">
                    <span>{t("home.hero.eyebrow")}</span>
                    <h1 id="hero-title" className="title-text text-5xl uppercase">
                        {featuredModel.name}
                    </h1>
                </div>
                <Link
                    href="/models"
                    className="flex flex-row items-center gap-2 font-semibold bg-gold text-black-text hover:bg-dark-gold py-3 px-6 transition-fast cursor-pointer"
                >
                    {t("home.hero.cta")}
                    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="var(--black-text)">
                        <path d="M16.4133 6L15.5553 6.92298L19.6739 11.3473H2V12.6527H19.6739L15.5541 17.077L16.4145 18L22 12L16.4145 6H16.4133Z" />
                    </svg>
                </Link>
            </div>
            <div className="absolute inset-0 h-full w-full hero-gradient z-9" />
        </section>
    )
}
