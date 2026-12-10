import { expect, test } from "@playwright/test"
import { prisma, register, uniqueEmail } from "./helpers"

test.afterAll(async () => {
    await prisma.$disconnect()
})

// Próximo dia útil com pelo menos dois dias de antecedência, no formato AAAA-MM-DD
function nextBusinessDay() {
    const date = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
    while (date.getUTCDay() === 0 || date.getUTCDay() === 6) {
        date.setUTCDate(date.getUTCDate() + 1)
    }
    return date.toISOString().slice(0, 10)
}

test.describe("service appointments", () => {
    test("books and cancels a service appointment", async ({ page }) => {
        await register(page, { email: uniqueEmail("appointment") })

        await page.goto("/home/appointments/new")
        await page.getByLabel("Concessionária").selectOption({ label: "Lamborghini São Paulo, São Paulo" })
        await page.getByLabel("Serviço").selectOption({ label: "Revisão programada" })
        await page.getByLabel("Data").fill(nextBusinessDay())

        const slots = page.getByRole("radio")
        await expect(slots.first()).toBeAttached()
        await slots.first().check({ force: true })
        await page.getByRole("button", { name: "Confirmar agendamento" }).click()

        await expect(page).toHaveURL(/\/home\/appointments\?created=1$/)
        const appointment = page.getByTestId("appointment")
        await expect(appointment).toHaveCount(1)
        await expect(appointment).toContainText("Revisão programada")
        await expect(appointment).toContainText("Lamborghini São Paulo")

        await appointment.getByRole("button", { name: "Cancelar agendamento" }).click()
        await expect(page.getByText("Você não tem agendamentos futuros.")).toBeVisible()
        await expect(page.getByTestId("appointment")).toContainText("Cancelado")
    })

    test("validates the form before booking", async ({ page }) => {
        await register(page, { email: uniqueEmail("appointment-invalid") })

        await page.goto("/home/appointments/new")
        await page.getByRole("button", { name: "Confirmar agendamento" }).click()

        await expect(page.getByText("Campo obrigatório").first()).toBeVisible()
        await expect(page).toHaveURL(/\/home\/appointments\/new$/)
    })
})
