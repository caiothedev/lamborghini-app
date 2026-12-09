import Link from "next/link"
import type { ComponentProps } from "react"

type LinkButtonProps = ComponentProps<typeof Link>

export default function LinkButton({ className = "", children, ...props }: LinkButtonProps) {
    return (
        <Link
            className={`inline-flex items-center justify-center gap-2 border border-white-text px-6 py-3 text-sm font-semibold uppercase tracking-widest hover:bg-white-background hover:text-black-text transition-fast ${className}`}
            {...props}
        >
            {children}
        </Link>
    )
}
