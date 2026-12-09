"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { MODELS, type VehicleModel } from "@lamborghini/catalog"
import { t } from "@/_lib/i18n"
import { configuratorRoute } from "@/_lib/routes"

export default function ConfigureYourSection() {
    const [selectedModel, setSelectedModel] = useState<VehicleModel>(MODELS[0]!)

    return (
        <section
            id="configure-your"
            aria-label={t("home.configure.label")}
            className="flex flex-col gap-5 px-4 md:px-8 lg:px-12 py-8 md:py-10 bg-foreground"
        >
            <div className="flex flex-row items-center justify-center gap-3 md:gap-5">
                {MODELS.map((model) => (
                    <button
                        key={model.slug}
                        type="button"
                        onClick={() => setSelectedModel(model)}
                        aria-pressed={selectedModel.slug === model.slug}
                        className="group p-2 flex flex-col items-center justify-center gap-2"
                    >
                        <span className="uppercase">{model.name}</span>
                        <div
                            className={`w-full h-1 bg-white-foreground group-hover:bg-white-foreground/60 transition-fast`}
                        />
                    </button>
                ))}
            </div>
            <div className="relative">
                <div className="flex flex-col gap-8 max-w-2xl">
                    <div className="flex flex-col">
                        <span>{t("home.configure.eyebrow")}</span>
                        <h2 data-testid="configure-model-name" className="title-text text-6xl uppercase">
                            {selectedModel.name}
                        </h2>
                    </div>
                    <div>
                        <Link
                            href={configuratorRoute(selectedModel.slug)}
                            className="w-fit flex flex-row items-center gap-2 font-semibold bg-gold text-black-text hover:bg-dark-gold py-3 px-6 transition-fast cursor-pointer"
                        >
                            {t("home.configure.cta")}
                            <svg
                                aria-hidden="true"
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="var(--black-text)"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M10 3h6" />
                                <path d="M13 3v4" />
                                <path d="M2 10v6" />
                                <path d="M2 13h4" />
                                <path d="M6 16a2 2 0 0 0 2 2h1a2 2 0 0 1 1.6.8l.3.4a2 2 0 0 0 1.6.8h2.264a2 2 0 0 0 1.789-1.106l1.67-3.341a1 1 0 0 1 .895-.553H21a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1h-3.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 7h-4a1 1 0 0 0-.8.4l-.9 1.2a1 1 0 0 1-.8.4H7a1 1 0 0 0-1 1z" />
                            </svg>
                        </Link>
                    </div>
                </div>
                <Image
                    key={selectedModel.slug}
                    src={selectedModel.images.configure}
                    alt={selectedModel.name}
                    width={3240}
                    height={1230}
                    sizes="100vw"
                    className="absolute inset-0"
                    draggable="false"
                />
            </div>
        </section>
    )
}
