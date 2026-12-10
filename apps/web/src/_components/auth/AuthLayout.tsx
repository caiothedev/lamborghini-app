import type { ReactNode } from "react"

interface AuthLayoutProps {
    title: string
    description: string
    children: ReactNode
    footer: ReactNode
}

export default function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
    return (
        <main className="flex flex-1 min-h-[75vh] items-center justify-center px-4 py-12 md:px-8 md:py-20">
            <div className="flex w-full max-w-md flex-col gap-10">
                <div className="flex flex-col gap-3">
                    <h1 className="title-text text-4xl md:text-5xl">{title}</h1>
                    <p className="text-white-text/70">{description}</p>
                </div>
                {children}
                <div className="flex flex-row flex-wrap items-center gap-1 border-t border-white-text/10 pt-6 text-sm">
                    {footer}
                </div>
            </div>
        </main>
    )
}
