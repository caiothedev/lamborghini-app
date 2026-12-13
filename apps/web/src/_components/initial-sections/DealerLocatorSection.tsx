import Link from "next/link"
import { t } from "@/_lib/i18n"

export default function DealerLocatorSection() {
    return (
        <section id="dealer-locator" aria-labelledby="dealer-title" className="relative min-h-[35vh] flex flex-col justify-center px-4 md:px-8 lg:px-12 py-8 md:py-10 bg-[url('/dealer/banner.jpg')] bg-cover bg-center bg-no-repeat">
            <div className="relative z-10 flex flex-col gap-8">
                <h2 className="title-text text-5xl">
                    {t("home.dealer.title")}
                </h2>
                <Link href="/dealerships" className="w-fit flex flex-row items-center gap-2 font-semibold bg-white-background text-black-text hover:bg-white-foreground py-3 px-6 transition-fast cursor-pointer">
                    {t("home.dealer.cta")}
                    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="var(--black-text)">
                        <path d="M16.4133 6L15.5553 6.92298L19.6739 11.3473H2V12.6527H19.6739L15.5541 17.077L16.4145 18L22 12L16.4145 6H16.4133Z" />
                    </svg>
                </Link>
            </div>
            <div className="dealer-gradient-background" />
        </section>
    )
}
