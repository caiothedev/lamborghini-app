import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { t } from "@/_lib/i18n"
import { PRIMARY_NAVIGATION, SECONDARY_NAVIGATION, isActiveLink } from "@/_lib/navigation"

// O roteador do Next não existe nos testes, basta fixar a rota atual
vi.mock("next/navigation", () => ({
    usePathname: () => "/models",
}))

const { default: MainMenu } = await import("@/_components/MainMenu")

describe("isActiveLink", () => {
    it("matches the route itself and its subpages", () => {
        expect(isActiveLink("/home/garage", "/home/garage")).toBe(true)
        expect(isActiveLink("/models/revuelto", "/models")).toBe(true)
        expect(isActiveLink("/models-archive", "/models")).toBe(false)
    })
})

describe("MainMenu", () => {
    it("renders every navigation link when open", () => {
        render(<MainMenu isOpen onClose={() => {}} />)

        const links = [...PRIMARY_NAVIGATION, ...SECONDARY_NAVIGATION.flatMap((group) => group.links)]
        for (const { href, labelKey } of links) {
            expect(screen.getByRole("link", { name: t(labelKey) })).toHaveAttribute("href", href)
        }
    })

    it("marks the current page link", () => {
        render(<MainMenu isOpen onClose={() => {}} />)

        expect(screen.getByRole("link", { name: t("menu.primary.models") })).toHaveAttribute("aria-current", "page")
        expect(screen.getByRole("link", { name: t("menu.primary.museum") })).not.toHaveAttribute("aria-current")
    })

    it("is inert while closed", () => {
        const { container } = render(<MainMenu isOpen={false} onClose={() => {}} />)

        expect(container.querySelector("#main-menu")).toHaveAttribute("inert")
    })

    it("closes on Escape, overlay click and link click", () => {
        const onClose = vi.fn()
        render(<MainMenu isOpen onClose={onClose} />)

        fireEvent.keyDown(document, { key: "Escape" })
        fireEvent.click(screen.getByTestId("main-menu-overlay"))
        fireEvent.click(screen.getByRole("link", { name: t("menu.primary.museum") }))

        expect(onClose).toHaveBeenCalledTimes(3)
    })

    it("locks the page scroll while open", () => {
        const { rerender } = render(<MainMenu isOpen onClose={() => {}} />)
        expect(document.body.style.overflow).toBe("hidden")

        rerender(<MainMenu isOpen={false} onClose={() => {}} />)
        expect(document.body.style.overflow).toBe("")
    })
})
