"use client"

import { usePathname } from "next/navigation"

export default function LayoutWrapper({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()

    return (
        <div className={`min-h-full flex flex-col ${pathname === "/" ? "" : "pt-(--header-height)"}`}>
            {children}
        </div>
    )
}