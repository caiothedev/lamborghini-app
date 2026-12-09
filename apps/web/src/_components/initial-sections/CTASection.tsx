import Link from "next/link"
import LinkButton from "@/_components/ui/LinkButton"

export default function CTASection() {
    return (
        <section
            id="cta-initial"
            aria-labelledby="cta-initial-title"
            className="flex flex-col gap-10 bg-background px-4 py-16 md:flex-row md:items-end md:justify-between md:px-8 md:py-24 lg:px-12"
        >
            <div className="flex max-w-3xl flex-col gap-4">
                <span className="text-xs font-semibold uppercase tracking-widest text-gold md:text-sm">
                </span>
                <h2 id="cta-initial-title" className="title-text text-5xl md:text-7xl">
                </h2>
                <p className="max-w-xl text-white-text/70"></p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                    href="/register"
                    className="flex flex-row items-center justify-center gap-2 bg-gold px-6 py-3 text-sm font-semibold uppercase tracking-widest text-black-text outline-none transition-fast hover:bg-dark-gold focus-visible:bg-dark-gold"
                >
                </Link>
                <LinkButton href="/login"></LinkButton>
            </div>
        </section>
    )
}