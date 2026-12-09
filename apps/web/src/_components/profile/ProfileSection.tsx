import type { ReactNode } from "react"

interface ProfileSectionProps {
    id: string
    title: string
    description?: string
    children: ReactNode
}

export default function ProfileSection({ id, title, description, children }: ProfileSectionProps) {
    return (
        <section aria-labelledby={id} className="flex flex-col gap-6 border-t border-white-text/10 pt-8">
            <div className="flex flex-col gap-2">
                <h2 id={id} className="title-text text-2xl md:text-3xl">
                    {title}
                </h2>
                {description && <p className="max-w-2xl text-sm text-white-text/70">{description}</p>}
            </div>
            {children}
        </section>
    )
}
