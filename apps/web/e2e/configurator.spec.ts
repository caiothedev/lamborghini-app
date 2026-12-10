import { expect, test } from "@playwright/test"

test.describe("configurator", () => {
    test("switches the model and links to its configurator", async ({ page }) => {
        await page.goto("/")
        const section = page.locator("#configure-your")

        await expect(section.getByTestId("configure-model-name")).toHaveText("Temerario Spyder")
        await expect(section.getByRole("link", { name: "Começar a configurar" })).toHaveAttribute(
            "href",
            "/configurator/temerario-spyder",
        )

        await section.getByRole("button", { name: "Revuelto SV" }).click()

        await expect(section.getByRole("button", { name: "Revuelto SV" })).toHaveAttribute("aria-pressed", "true")
        await expect(section.getByTestId("configure-model-name")).toHaveText("Revuelto SV")
        await expect(section.getByRole("link", { name: "Começar a configurar" })).toHaveAttribute(
            "href",
            "/configurator/revuelto-sv",
        )
    })

    test("browses the model families carousel", async ({ page }) => {
        await page.goto("/")
        const carousel = page.locator("#models")

        await expect(carousel.getByRole("img", { name: "Revuelto", exact: true })).toBeVisible()
        await carousel.getByRole("button", { name: "Próxima família" }).click()
        await expect(carousel.getByRole("img", { name: "Temerario", exact: true })).toBeVisible()
        await carousel.getByRole("button", { name: "Família anterior" }).click()
        await carousel.getByRole("button", { name: "Família anterior" }).click()
        await expect(carousel.getByRole("img", { name: "Urus", exact: true })).toBeVisible()
    })

    test("finds models through the site search", async ({ page }) => {
        await page.goto("/search")
        await expect(page.getByRole("heading", { name: "Acesso rápido" })).toBeVisible()

        await page.getByLabel("Buscar no site").fill("urus")
        await page.getByRole("button", { name: "Pesquisar" }).click()

        await expect(page).toHaveURL(/\/search\?q=urus$/)
        const models = page.locator("section", { has: page.getByRole("heading", { name: /Modelos/ }) })
        await expect(models.getByRole("link", { name: /Urus SE Performante/ })).toHaveAttribute(
            "href",
            "/configurator/urus-se-performante",
        )
    })
})
