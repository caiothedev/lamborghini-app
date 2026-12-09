import LinkButton from "@/_components/ui/LinkButton"
import { t } from "@/_lib/i18n"

export default function NotFound() {
    return (
        <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
            <div className="flex flex-col gap-2">
                <h1 className="title-text text-5xl">{t("errors.notFound.title")}</h1>
                <p>{t("errors.notFound.description")}</p>
            </div>
            <LinkButton href="/">{t("common.backHome")}</LinkButton>
        </main>
    )
}
