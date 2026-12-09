import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import Footer from "@/_components/Footer"
import { t } from "@/_lib/i18n"
import { FOOTER_NAVIGATION } from "@/_lib/navigation"

describe("Footer", () => {
    it("renders every navigation group with its links", () => {
        render(<Footer />)

        for (const { titleKey, links } of FOOTER_NAVIGATION) {
            expect(screen.getByRole("heading", { name: t(titleKey) })).toBeInTheDocument()
            for (const { href, labelKey } of links) {
                expect(screen.getByRole("link", { name: t(labelKey) })).toHaveAttribute("href", href)
            }
        }
    })

    it("shows the current year in the copyright", () => {
        render(<Footer />)

        expect(screen.getByText(t("footer.copyright", { year: new Date().getFullYear() }))).toBeInTheDocument()
    })

    it("links back to the top of the page", () => {
        render(<Footer />)

        expect(screen.getByRole("link", { name: t("footer.backToTop") })).toHaveAttribute("href", "#")
    })
})
