import type { ReactNode } from "react"
import { t } from "@/_lib/i18n"

interface CustomerPageHeaderProps {
    title: string
    description: string
    actions?: ReactNode
}

// Cabeçalho comum das páginas da área do cliente
export default function CustomerPageHeader({ title, description, actions }: CustomerPageHeaderProps) {
    return (
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-3">
                <span className="text-xs font-semibold uppercase tracking-widest text-gold">
                    {t("header.customerArea")}
                </span>
                <h1 className="title-text text-5xl md:text-7xl">{title}</h1>
                <p className="max-w-xl text-white-text/70">{description}</p>
            </div>
            {actions}
        </div>
    )
}
