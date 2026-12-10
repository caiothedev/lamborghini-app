import { expect, test } from "@playwright/test"
import { generateTotp, getTimeStep } from "../src/_lib/auth/totp"
import { createVerificationLink, login, logout, PASSWORD, prisma, register, uniqueEmail } from "./helpers"

test.afterAll(async () => {
    await prisma.$disconnect()
})

test.describe("authentication", () => {
    test("registers a new account and opens the customer area", async ({ page }) => {
        await register(page, { name: "Ferruccio Teste", email: uniqueEmail("register") })

        await expect(page.getByRole("heading", { name: "Olá, Ferruccio" })).toBeVisible()

        await page.goto("/home/profile")
        await expect(page.getByTestId("email-status")).toHaveText("E-mail não verificado")
    })

    test("shows an error for wrong credentials", async ({ page }) => {
        await login(page, uniqueEmail("unknown"), "Wrong1234")

        await expect(page.getByText("E-mail ou senha incorretos")).toBeVisible()
        await expect(page).toHaveURL(/\/login$/)
    })

    test("sends guests to the login page and returns after signing in", async ({ page }) => {
        const email = uniqueEmail("callback")
        await register(page, { email })
        await logout(page)

        await page.goto("/home/profile")
        await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fhome%2Fprofile$/)

        await page.getByLabel("E-mail").fill(email)
        await page.getByLabel("Senha").fill(PASSWORD)
        await page.getByRole("button", { name: "Entrar" }).click()

        await expect(page).toHaveURL(/\/home\/profile$/)
    })

    test("confirms a password reset request without revealing the account", async ({ page }) => {
        await page.goto("/forgot-password")
        await page.getByLabel("E-mail").fill(uniqueEmail("forgot"))
        await page.getByRole("button", { name: "Enviar link" }).click()

        await expect(page.getByRole("status")).toContainText("Se houver uma conta com este e-mail")
    })

    test("verifies the email address from the link", async ({ page }) => {
        const email = uniqueEmail("verify")
        await register(page, { email })

        await page.goto(await createVerificationLink(email))
        await page.getByRole("button", { name: "Confirmar e-mail" }).click()
        await expect(page.getByText("E-mail confirmado com sucesso.")).toBeVisible()

        await page.goto("/home/profile")
        await expect(page.getByTestId("email-status")).toHaveText("E-mail verificado")
    })

    test("enables two-step verification and requires the code on the next sign in", async ({ page }) => {
        const email = uniqueEmail("two-factor")
        await register(page, { email })

        await page.goto("/home/profile")
        await page.getByRole("button", { name: "Ativar verificação em duas etapas" }).click()

        const secret = await page.getByTestId("two-factor-secret").getAttribute("data-secret")
        expect(secret).toBeTruthy()

        await page.getByLabel("Código de verificação").fill(generateTotp(secret!, getTimeStep(Date.now())))
        await page.getByRole("button", { name: "Confirmar e ativar" }).click()

        const recoveryCodes = page.getByTestId("recovery-codes").getByRole("listitem")
        await expect(recoveryCodes).toHaveCount(10)
        const recoveryCode = (await recoveryCodes.first().textContent())!.trim()

        await logout(page)

        // Primeiro login com o código do aplicativo, o próximo passo de tempo ainda não foi usado
        await login(page, email)
        await expect(page).toHaveURL(/\/login\/two-factor/)
        await page.getByLabel("Código de verificação").fill("000000")
        await page.getByRole("button", { name: "Verificar" }).click()
        await expect(page.getByText("Código inválido. Confira o aplicativo e tente novamente.")).toBeVisible()

        await page.getByLabel("Código de verificação").fill(generateTotp(secret!, getTimeStep(Date.now()) + 1))
        await page.getByRole("button", { name: "Verificar" }).click()
        await expect(page).toHaveURL(/\/home$/)

        // Segundo login com um código de recuperação
        await logout(page)
        await login(page, email)
        await page.getByLabel("Código de verificação").fill(recoveryCode)
        await page.getByRole("button", { name: "Verificar" }).click()
        await expect(page).toHaveURL(/\/home$/)

        await page.goto("/home/profile")
        await expect(page.getByTestId("two-factor-status")).toHaveText("Ativada")
        await expect(page.getByText("Códigos de recuperação disponíveis: 9")).toBeVisible()
    })
})
