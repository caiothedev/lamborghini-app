"use client"

import Link from "next/link"
import Image from "next/image"
import { useState, type KeyboardEvent } from "react"
import { FAMILIES, getModelsByFamily } from "@lamborghini/catalog"
import { t } from "@/_lib/i18n"

// Volta ao início ao passar do último item e vice-versa
function wrapIndex(index: number, total: number) {
    return (index + total) % total
}

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
    return (
        <svg
            aria-hidden="true"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="currentColor"
            className={direction === "left" ? "rotate-180" : undefined}
        >
            <path d="M16.4133 6L15.5553 6.92298L19.6739 11.3473H2V12.6527H19.6739L15.5541 17.077L16.4145 18L22 12L16.4145 6H16.4133Z" />
        </svg>
    )
}

export default function ModelsSection() {
    const [activeIndex, setActiveIndex] = useState(0)
    const activeFamily = FAMILIES[activeIndex]!
    const total = FAMILIES.length
    const familyModels = getModelsByFamily(activeFamily.slug)

    const goTo = (index: number) => setActiveIndex(wrapIndex(index, total))

    // As setas do teclado trocam de família quando o foco está dentro do carrossel
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "ArrowLeft") {
            event.preventDefault()
            goTo(activeIndex - 1)
        } else if (event.key === "ArrowRight") {
            event.preventDefault()
            goTo(activeIndex + 1)
        }
    }

    return (
        <section
            id="models"
            aria-labelledby="models-title"
            className="flex flex-col gap-8 bg-white-background text-black-text px-4 md:px-8 lg:px-12 py-8 md:py-10"
        >
            <div className="flex flex-row items-center justify-between gap-3 md:gap-5">
                <h2 id="models-title" className="title-text text-4xl">
                    {t("home.models.title")}
                </h2>
                <Link href="/models" className="flex flex-row items-center gap-2 hover:text-dark-gold transition-fast">
                    {t("home.models.discover")}
                    <ArrowIcon direction="right" />
                </Link>
            </div>
            <div
                role="region"
                aria-roledescription={t("home.models.carousel")}
                aria-label={t("home.models.title")}
                tabIndex={0}
                onKeyDown={handleKeyDown}
                className="flex flex-col items-center gap-6 outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
                <div aria-live="polite" className="flex w-full flex-col items-center gap-6">
                    <Image
                        key={`wordmark-${activeFamily.slug}`}
                        src={activeFamily.images.wordmark}
                        alt={activeFamily.name}
                        width={1700}
                        height={229}
                        sizes="(min-width: 768px) 480px, 80vw"
                        className="h-auto w-4/5 max-w-120"
                        draggable="false"
                    />
                    <Image
                        key={`showcase-${activeFamily.slug}`}
                        src={activeFamily.images.showcase}
                        alt={t("home.models.showcaseAlt", { name: activeFamily.name })}
                        width={1800}
                        height={520}
                        sizes="100vw"
                        className="h-auto w-full max-w-6xl"
                        draggable="false"
                    />
                    <ul className="flex flex-row flex-wrap items-center justify-center gap-x-6 gap-y-2">
                        {familyModels.map((model) => (
                            <li key={model.slug} className="text-sm font-semibold uppercase tracking-widest">
                                {model.name}
                            </li>
                        ))}
                    </ul>
                    <p className="max-w-2xl text-center text-sm">
                        {t(`catalog.families.${activeFamily.slug}.description`)}
                    </p>
                </div>
                <div className="flex flex-row items-center gap-6">
                    <button
                        type="button"
                        onClick={() => goTo(activeIndex - 1)}
                        aria-label={t("home.models.previous")}
                        className="p-2 hover:text-dark-gold transition-fast"
                    >
                        <ArrowIcon direction="left" />
                    </button>
                    <div className="flex flex-row items-center gap-2">
                        {FAMILIES.map((family, index) => (
                            <button
                                key={family.slug}
                                type="button"
                                onClick={() => goTo(index)}
                                aria-label={t("home.models.goTo", { name: family.name })}
                                aria-current={index === activeIndex}
                                className={`h-1 w-8 transition-fast ${index === activeIndex ? "bg-black-text" : "bg-white-foreground hover:bg-white-subtext"}`}
                            />
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={() => goTo(activeIndex + 1)}
                        aria-label={t("home.models.next")}
                        className="p-2 hover:text-dark-gold transition-fast"
                    >
                        <ArrowIcon direction="right" />
                    </button>
                </div>
            </div>
        </section>
    )
}
