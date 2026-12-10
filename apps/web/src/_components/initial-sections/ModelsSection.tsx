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
        <section id="models" aria-labelledby="models-title" className="flex flex-col bg-white-background text-black-text px-4 md:px-8 lg:px-12 py-8 md:py-10">
            <div className="flex flex-row items-center justify-between gap-3 md:gap-5">
                <h2 className="title-text text-4xl">
                    {t("home.models.title")}
                </h2>
                <Link href="/models" className="flex flex-row items-center gap-2 transition-fast">
                    {t("home.models.discover")}
                    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="var(--black-text)">
                        <path d="M16.4133 6L15.5553 6.92298L19.6739 11.3473H2V12.6527H19.6739L15.5541 17.077L16.4145 18L22 12L16.4145 6H16.4133Z" />
                    </svg>
                </Link>
            </div>
            <div>
                <div className="flex flex-col"> {/* essa div pode se mover, o restante é fixo */}
                    <div className="flex flex-col items-center gap-4">
                        <Image
                            src="/models/center-light/"
                            alt="Logo do modelo"
                            width={0} height={0}
                            className=""
                            draggable="false"
                        />
                        <h2 className="title-text text-5xl">NOME DO MODELO</h2>
                        <Image
                            src=""
                            alt=""
                            width={0} height={0}
                            className=""
                            draggable="false"
                        />
                    </div>
                    <div className="flex flex-col">
                        <div className="flex flex-row gap-2">
                        </div>
                        <div className="flex flex-row gap-2">
                        </div>
                    </div>
                </div>
                <div>
                    <p className="text-sm text-center">texto unico para cada modelo, ao passar o modelo, trocar o texto</p>
                </div>
            </div>
        </section>
    )
}