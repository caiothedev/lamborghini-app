import { defineConfig, devices } from "@playwright/test"

const PORT = Number(process.env.E2E_PORT ?? 3100)
const baseURL = `http://localhost:${PORT}`
const isCI = Boolean(process.env.CI)

// Os testes E2E usam o banco configurado no DATABASE_URL, rode as migrations e o seed antes
export default defineConfig({
    testDir: "./e2e",
    fullyParallel: true,
    forbidOnly: isCI,
    retries: isCI ? 1 : 0,
    workers: isCI ? 2 : undefined,
    reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
    use: {
        baseURL,
        locale: "pt-BR",
        trace: "on-first-retry",
    },
    projects: [
        {
            name: "chromium",
            use: {
                ...devices["Desktop Chrome"],
                // Permite usar um Chromium já instalado na máquina em vez do baixado pelo Playwright
                launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined },
            },
        },
    ],
    webServer: {
        // No CI o app roda já compilado, localmente o servidor de desenvolvimento é reaproveitado se estiver aberto
        command: isCI ? `npm run start -- -p ${PORT}` : `npm run dev -- -p ${PORT}`,
        url: baseURL,
        reuseExistingServer: !isCI,
        timeout: 180_000,
        env: { NEXT_PUBLIC_APP_URL: baseURL },
    },
})
