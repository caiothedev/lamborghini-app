import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import Button from "@/_components/ui/Button"
import { t } from "@/_lib/i18n"
import {
    SEARCH_MAX_LENGTH,
    SEARCH_PARAM,
    SEARCH_SHORTCUTS,
    sanitizeQuery,
    searchSite,
    type SearchPage,
} from "@/_lib/search"

export const metadata: Metadata = {
    title: t("search.title"),
}

function ArrowIcon() {
    return (
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16.4133 6L15.5553 6.92298L19.6739 11.3473H2V12.6527H19.6739L15.5541 17.077L16.4145 18L22 12L16.4145 6H16.4133Z" />
        </svg>
    )
}

function PageCard({ page }: { page: SearchPage }) {
    return (
        <li>
            <Link
                href={page.href}
                className="group flex h-full flex-col justify-between gap-6 border border-white-text/10 bg-foreground p-6 transition-fast hover:border-gold focus-visible:border-gold outline-none"
            >
                <div className="flex flex-col gap-2">
                    <h3 className="title-text text-2xl group-hover:text-gold transition-fast">{t(page.titleKey)}</h3>
                    <p className="text-sm text-white-text/70">{t(page.descriptionKey)}</p>
                </div>
                <ArrowIcon />
            </Link>
        </li>
    )
}

function ResultSection({
    id,
    title,
    count,
    children,
}: {
    id: string
    title: string
    count: number
    children: ReactNode
}) {
    if (count === 0) {
        return null
    }
    return (
        <section aria-labelledby={id} className="flex flex-col gap-6">
            <h2 id={id} className="title-text text-3xl">
                {title} <span className="text-white-text/50">({count})</span>
            </h2>
            {children}
        </section>
    )
}

export default async function Search({ searchParams }: PageProps<"/search">) {
    const query = sanitizeQuery((await searchParams)[SEARCH_PARAM])
    const results = query ? await searchSite(query) : null
    const total = results ? results.models.length + results.dealerships.length + results.pages.length : 0

    return (
        <main className="flex flex-1 flex-col gap-12 px-4 py-12 md:px-8 md:py-20 lg:px-12">
            <div className="flex flex-col gap-6">
                <h1 className="title-text text-5xl md:text-7xl">{t("search.title")}</h1>
                <form role="search" action="/search" className="flex max-w-3xl flex-col gap-4 sm:flex-row sm:items-end">
                    <div className="flex flex-1 flex-col gap-2">
                        <label
                            htmlFor="search-query"
                            className="text-xs font-semibold uppercase tracking-widest text-white-text/70"
                        >
                            {t("search.label")}
                        </label>
                        <input
                            id="search-query"
                            type="search"
                            name={SEARCH_PARAM}
                            defaultValue={query}
                            maxLength={SEARCH_MAX_LENGTH}
                            placeholder={t("search.placeholder")}
                            className="w-full border-b border-white-text/30 bg-transparent py-3 text-lg text-white-text outline-none transition-fast placeholder:text-white-text/40 focus:border-gold"
                        />
                    </div>
                    <Button type="submit">{t("search.submit")}</Button>
                </form>
            </div>

            {!results && (
                <section aria-labelledby="search-shortcuts" className="flex flex-col gap-6">
                    <h2 id="search-shortcuts" className="title-text text-3xl">
                        {t("search.shortcuts")}
                    </h2>
                    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {SEARCH_SHORTCUTS.map((page) => (
                            <PageCard key={page.id} page={page} />
                        ))}
                    </ul>
                </section>
            )}

            {results && (
                <div className="flex flex-col gap-12">
                    <p role="status" className="text-white-text/70">
                        {total === 0
                            ? t("search.noResults", { query })
                            : t("search.resultsFor", { query, count: total })}
                    </p>

                    <ResultSection id="search-models" title={t("search.sections.models")} count={results.models.length}>
                        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {results.models.map(({ model, familyName, href }) => (
                                <li key={model.slug}>
                                    <Link
                                        href={href}
                                        className="group flex h-full flex-col gap-4 border border-white-text/10 bg-foreground p-6 transition-fast hover:border-gold outline-none focus-visible:border-gold"
                                    >
                                        <Image
                                            src={model.images.configure}
                                            alt={model.name}
                                            width={3240}
                                            height={1230}
                                            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                                            className="h-auto w-full"
                                        />
                                        <span className="text-xs font-semibold uppercase tracking-widest text-gold">
                                            {t("search.family", { name: familyName })}
                                        </span>
                                        <h3 className="title-text text-2xl group-hover:text-gold transition-fast">
                                            {model.name}
                                        </h3>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </ResultSection>

                    <ResultSection
                        id="search-dealerships"
                        title={t("search.sections.dealerships")}
                        count={results.dealerships.length}
                    >
                        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {results.dealerships.map((dealership) => (
                                <li
                                    key={dealership.id}
                                    className="flex flex-col gap-2 border border-white-text/10 bg-foreground p-6"
                                >
                                    <h3 className="title-text text-2xl">{dealership.name}</h3>
                                    <p className="text-sm text-white-text/70">
                                        {[dealership.street, dealership.city, dealership.state, dealership.country]
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                    {dealership.phone && (
                                        <p className="text-sm text-white-text/70">{dealership.phone}</p>
                                    )}
                                    {dealership.offersService && (
                                        <Link
                                            href={`/home/appointments/new?dealership=${dealership.id}`}
                                            className="mt-2 text-sm font-semibold uppercase tracking-widest text-gold hover:text-dark-gold transition-fast"
                                        >
                                            {t("search.scheduleHere")}
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </ResultSection>

                    <ResultSection id="search-pages" title={t("search.sections.pages")} count={results.pages.length}>
                        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {results.pages.map((page) => (
                                <PageCard key={page.id} page={page} />
                            ))}
                        </ul>
                    </ResultSection>
                </div>
            )}
        </main>
    )
}
