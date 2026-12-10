import { expect, type Page } from "@playwright/test"
import { PrismaClient } from "@prisma/client"
import { generateOpaqueToken, hashOpaqueToken } from "../src/_lib/auth/token"

export const prisma = new PrismaClient()

export const PASSWORD = "Huracan2014"

// Cada teste usa um e-mail novo para rodar em paralelo sem conflitos
export function uniqueEmail(prefix: string) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`
}

export async function register(page: Page, { name = "Ferruccio Teste", email }: { name?: string; email: string }) {
    await page.goto("/register")
    await page.getByLabel("Nome").fill(name)
    await page.getByLabel("E-mail").fill(email)
    await page.getByLabel("Senha", { exact: true }).fill(PASSWORD)
    await page.getByLabel("Confirmar senha").fill(PASSWORD)
    await page.getByRole("button", { name: "Criar conta" }).click()
    await expect(page).toHaveURL(/\/home$/)
}

export async function login(page: Page, email: string, password = PASSWORD) {
    await page.goto("/login")
    await page.getByLabel("E-mail").fill(email)
    await page.getByLabel("Senha").fill(password)
    await page.getByRole("button", { name: "Entrar" }).click()
}

export async function logout(page: Page) {
    await page.goto("/home/profile")
    await page.getByRole("button", { name: "Sair" }).click()
    await expect(page).toHaveURL(/\/$/)
}

// O e-mail de verificação só aparece no terminal do servidor, o teste cria um link válido direto no banco
export async function createVerificationLink(email: string) {
    const user = await prisma.user.findUniqueOrThrow({ where: { email }, select: { id: true } })
    const token = generateOpaqueToken()
    await prisma.emailVerificationToken.create({
        data: { tokenHash: hashOpaqueToken(token), userId: user.id, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
    })
    return `/verify-email?token=${token}`
}
