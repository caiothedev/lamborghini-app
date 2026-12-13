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
        <section id="models" aria-labelledby="models-title" className="w-full flex flex-col justify-center gap-8 bg-white-background text-black-text px-4 md:px-8 lg:px-12 py-8 md:py-10">
            <div className="flex flex-row items-center justify-between gap-3 md:gap-5">
                <h2 className="title-text text-4xl">
                    {t("home.models.title")}
                </h2>
                <Link href="/models" className="flex flex-row items-center gap-2 font-semibold bg-white-foreground hover:bg-white-foreground/60 py-3 px-6 transition-fast">
                    {t("home.models.discover")}
                    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="var(--black-text)">
                        <path d="M16.4133 6L15.5553 6.92298L19.6739 11.3473H2V12.6527H19.6739L15.5541 17.077L16.4145 18L22 12L16.4145 6H16.4133Z" />
                    </svg>
                </Link>
            </div>
            <div className="w-full max-w-6xl mx-auto flex flex-col gap-8" onKeyDown={handleKeyDown} tabIndex={0}>
                <div className="relative w-full flex flex-row items-center justify-between gap-12">
                    <button type="button" onClick={() => goTo(activeIndex - 1)} className="group p-1 relative flex items-center justify-center size-18 lg:size-20 shrink-0 cursor-pointer active:scale-95 transition-fast">
                        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" className="absolute stroke-current group-hover:stroke-black/80 transition-fast">
                            <path d="M15.646 22.354L5.29297 12L15.647 1.646L16.353 2.353L6.70697 12L16.353 21.646L15.646 22.354Z" strokeWidth="1" strokeLinejoin="round" fill="none" />
                        </svg>
                        <svg aria-hidden="true" viewBox="0 0 50.464 58.271" className="size-full fill-none stroke-current group-hover:stroke-black/80 transition-fast">
                            <path strokeWidth="1.5" d="M50.464 43.992L25.732 58.271 1 43.992V15.434L25.732 1.155l24.732 14.279z" transform="translate(0.5 0)" />
                        </svg>
                    </button>
                    <button type="button" onClick={() => goTo(activeIndex + 1)} className="group p-1 relative flex items-center justify-center size-18 lg:size-20 shrink-0 cursor-pointer active:scale-95 transition-fast">
                        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" className="absolute stroke-current group-hover:stroke-black/80 transition-fast">
                            <path d="M8.35397 22.354L7.64697 21.647L17.293 12L7.64697 2.35397L8.35297 1.64697L18.707 12L8.35297 22.354H8.35397Z" strokeWidth="1" strokeLinejoin="round" fill="none" />
                        </svg>
                        <svg aria-hidden="true" viewBox="0 0 50.464 58.271" className="size-full fill-none stroke-current group-hover:stroke-black/80 transition-fast">
                            <path strokeWidth="1.5" d="M50.464 43.992L25.732 58.271 1 43.992V15.434L25.732 1.155l24.732 14.279z" transform="translate(0.5 0)" />
                        </svg>
                    </button>
                </div>
                <div className="flex flex-col -mt-25"> {/* essa div pode se mover, o restante é fixo */}
                    <div key={activeFamily.slug} className="flex flex-col items-center gap-4 w-full">
                        <div className="relative w-98 h-22">
                            <Image
                                src={activeFamily.images.wordmark}
                                alt={`Logo ${activeFamily.name}`}
                                fill
                                sizes="1620px"
                                className="object-contain"
                                quality={100}
                                draggable="false"
                            />
                        </div>
                        <h2 className="title-text text-6xl scale-y-108">
                            {activeFamily.name}
                        </h2>
                        <div className="relative w-full max-w-5xl h-64 md:h-96 -mt-14">
                            <Image
                                src={activeFamily.images.showcase}
                                alt={activeFamily.name}
                                fill
                                className="object-contain"
                                draggable="false"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <div className="flex flex-row gap-2">
                            <div>
                                <span>{}</span>
                                <div />
                            </div>
                        </div>
                        <div className="flex flex-row gap-2">
                        </div>
                    </div>
                </div>
                <div>
                    <p className="text-sm text-center">{activeFamily.description}</p>
                </div>
            </div>
        </section>
    )
}