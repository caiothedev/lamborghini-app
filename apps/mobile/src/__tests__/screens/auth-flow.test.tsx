import * as Notifications from "expo-notifications"
import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library"

// Armazenamento seguro em memória, cada teste começa vazio
const mockStore = new Map<string, string>()
jest.mock("expo-secure-store", () => ({
    getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
        mockStore.set(key, value)
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
        mockStore.delete(key)
    }),
}))

const TOKEN_KEY = "lamborghini.session-token"
const fetchMock = jest.fn()
global.fetch = fetchMock

const user = {
    id: "user-1",
    name: "Ferruccio Lamborghini",
    email: "ferruccio@example.com",
    role: "CUSTOMER",
    imageProfile: null,
}

function response(status: number, body?: unknown) {
    return { ok: status >= 200 && status < 300, status, json: async () => body }
}

// Respostas das rotas de autenticação, as demais rotas da área do cliente devolvem listas vazias
let authResponses: ReturnType<typeof response>[] = []

function mockAuthResponse(...responses: ReturnType<typeof response>[]) {
    authResponses = responses
}

function routeFetch(url: string) {
    if (url.includes("/api/mobile/auth/")) {
        // A última resposta configurada se repete para as chamadas seguintes
        const next = authResponses.length > 1 ? authResponses.shift() : authResponses[0]
        return Promise.resolve(next ?? response(500))
    }
    if (url.endsWith("/api/mobile/appointments")) {
        return Promise.resolve(response(200, { appointments: [] }))
    }
    if (url.endsWith("/api/mobile/vehicles")) {
        return Promise.resolve(response(200, { vehicles: [] }))
    }
    return Promise.resolve(response(404))
}

// Última chamada às rotas de autenticação, ignorando as buscas da tela inicial
function lastRequest() {
    const calls = fetchMock.mock.calls as [string, RequestInit][]
    const [url, init] = calls.filter(([callUrl]) => callUrl.includes("/api/mobile/auth/")).at(-1)!
    return { url, init, body: init.body ? JSON.parse(String(init.body)) : undefined }
}

async function openApp(initialUrl = "/") {
    await renderRouter("./src/app", { initialUrl })
}

beforeEach(() => {
    jest.clearAllMocks()
    mockStore.clear()
    fetchMock.mockReset()
    fetchMock.mockImplementation(routeFetch)
    authResponses = []
})

describe("authentication flow", () => {
    it("shows the welcome screen to guests", async () => {
        await openApp()

        expect(await screen.findByRole("header", { name: "Lamborghini" })).toBeOnTheScreen()
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it("redirects guests away from the customer area", async () => {
        await openApp("/home")

        expect(await screen.findByRole("header", { name: "Lamborghini" })).toBeOnTheScreen()
        expect(screen).toHavePathname("/")
    })

    it("validates the login form on the device before calling the api", async () => {
        await openApp("/login")

        await fireEvent.changeText(await screen.findByLabelText("E-mail"), "invalid")
        await fireEvent.press(screen.getByRole("button", { name: "Entrar" }))

        expect(await screen.findByText("Informe um e-mail válido")).toBeOnTheScreen()
        expect(screen.getByText("Campo obrigatório")).toBeOnTheScreen()
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it("signs in, stores the token and opens the customer area", async () => {
        mockAuthResponse(response(200, { token: "new-token", expiresAt: "2027-01-01T00:00:00.000Z", user }))
        await openApp("/login")

        await fireEvent.changeText(await screen.findByLabelText("E-mail"), " Ferruccio@Example.com ")
        await fireEvent.changeText(screen.getByLabelText("Senha"), "Huracan2014")
        await fireEvent.press(screen.getByRole("button", { name: "Entrar" }))

        expect(await screen.findByRole("header", { name: "Olá, Ferruccio" })).toBeOnTheScreen()
        expect(screen).toHavePathname("/home")
        expect(mockStore.get(TOKEN_KEY)).toBe("new-token")
        // O e-mail sai normalizado pelo mesmo schema usado no servidor
        expect(lastRequest().body).toEqual({ email: "ferruccio@example.com", password: "Huracan2014" })
    })

    it("shows the api error when the credentials are wrong", async () => {
        mockAuthResponse(response(401, { error: { formError: "auth.errors.invalidCredentials" } }))
        await openApp("/login")

        await fireEvent.changeText(await screen.findByLabelText("E-mail"), "ferruccio@example.com")
        await fireEvent.changeText(screen.getByLabelText("Senha"), "Wrong1234")
        await fireEvent.press(screen.getByRole("button", { name: "Entrar" }))

        expect(await screen.findByText("E-mail ou senha incorretos")).toBeOnTheScreen()
        expect(mockStore.has(TOKEN_KEY)).toBe(false)
    })

    it("shows a connection message when the server is unreachable", async () => {
        fetchMock.mockRejectedValue(new TypeError("Network request failed"))
        await openApp("/login")

        await fireEvent.changeText(await screen.findByLabelText("E-mail"), "ferruccio@example.com")
        await fireEvent.changeText(screen.getByLabelText("Senha"), "Huracan2014")
        await fireEvent.press(screen.getByRole("button", { name: "Entrar" }))

        expect(
            await screen.findByText("Não foi possível conectar ao servidor. Verifique sua conexão."),
        ).toBeOnTheScreen()
    })

    it("shows the taken email error on the register form", async () => {
        mockAuthResponse(response(409, { error: { fieldErrors: { email: "auth.errors.emailTaken" } } }))
        await openApp("/register")

        await fireEvent.changeText(await screen.findByLabelText("Nome"), "Ferruccio Lamborghini")
        await fireEvent.changeText(screen.getByLabelText("E-mail"), "ferruccio@example.com")
        await fireEvent.changeText(screen.getByLabelText("Senha"), "Miura1966")
        await fireEvent.changeText(screen.getByLabelText("Confirmar senha"), "Miura1966")
        await fireEvent.press(screen.getByRole("button", { name: "Criar conta" }))

        expect(await screen.findByText("Este e-mail já está cadastrado")).toBeOnTheScreen()
        expect(lastRequest().url).toBe("http://localhost:3000/api/mobile/auth/register")
    })

    it("restores a stored session and signs out", async () => {
        mockStore.set(TOKEN_KEY, "stored-token")
        mockAuthResponse(response(200, { expiresAt: "2027-01-01T00:00:00.000Z", user }), response(204))
        await openApp()

        expect(await screen.findByRole("header", { name: "Olá, Ferruccio" })).toBeOnTheScreen()

        await fireEvent.press(screen.getByRole("button", { name: "Sair" }))

        expect(await screen.findByRole("header", { name: "Lamborghini" })).toBeOnTheScreen()
        expect(mockStore.has(TOKEN_KEY)).toBe(false)
        await waitFor(() => expect(lastRequest().url).toBe("http://localhost:3000/api/mobile/auth/logout"))
        expect(lastRequest().init.headers).toMatchObject({ Authorization: "Bearer stored-token" })
    })

    it("discards a stored token that the server rejects", async () => {
        mockStore.set(TOKEN_KEY, "expired-token")
        mockAuthResponse(response(401, { error: { formError: "auth.errors.sessionExpired" } }))
        await openApp()

        expect(await screen.findByRole("header", { name: "Lamborghini" })).toBeOnTheScreen()
        expect(mockStore.has(TOKEN_KEY)).toBe(false)
    })

    it("keeps the stored token when the server is unreachable", async () => {
        mockStore.set(TOKEN_KEY, "stored-token")
        fetchMock.mockRejectedValue(new TypeError("Network request failed"))
        await openApp()

        expect(await screen.findByRole("header", { name: "Lamborghini" })).toBeOnTheScreen()
        expect(mockStore.get(TOKEN_KEY)).toBe("stored-token")
    })

    it("asks for the two-factor code before opening the customer area", async () => {
        mockAuthResponse(
            response(200, {
                twoFactorRequired: true,
                challengeToken: "challenge-1",
                expiresAt: "2027-01-01T00:00:00.000Z",
            }),
            response(400, { error: { fieldErrors: { code: "twoFactor.errors.invalidCode" } } }),
            response(200, { token: "new-token", expiresAt: "2027-01-01T00:00:00.000Z", user }),
        )
        await openApp("/login")

        await fireEvent.changeText(await screen.findByLabelText("E-mail"), "ferruccio@example.com")
        await fireEvent.changeText(screen.getByLabelText("Senha"), "Huracan2014")
        await fireEvent.press(screen.getByRole("button", { name: "Entrar" }))

        expect(await screen.findByRole("header", { name: "Verificação em duas etapas" })).toBeOnTheScreen()
        expect(mockStore.has(TOKEN_KEY)).toBe(false)

        await fireEvent.changeText(screen.getByLabelText("Código de verificação"), "000000")
        await fireEvent.press(screen.getByRole("button", { name: "Verificar" }))
        expect(await screen.findByText("Código inválido. Confira o aplicativo e tente novamente.")).toBeOnTheScreen()

        await fireEvent.changeText(screen.getByLabelText("Código de verificação"), "123 456")
        await fireEvent.press(screen.getByRole("button", { name: "Verificar" }))

        expect(await screen.findByRole("header", { name: "Olá, Ferruccio" })).toBeOnTheScreen()
        expect(mockStore.get(TOKEN_KEY)).toBe("new-token")
        expect(lastRequest().url).toBe("http://localhost:3000/api/mobile/auth/two-factor")
        expect(lastRequest().body).toEqual({ challengeToken: "challenge-1", code: "123456" })
    })

    it("requests a password reset link", async () => {
        mockAuthResponse(response(200, { formSuccess: "auth.forgotPassword.success" }))
        await openApp("/forgot-password")

        await fireEvent.changeText(await screen.findByLabelText("E-mail"), "Ferruccio@Example.com")
        await fireEvent.press(screen.getByRole("button", { name: "Enviar link" }))

        expect(
            await screen.findByText(
                "Se houver uma conta com este e-mail, você receberá um link para redefinir a senha em instantes.",
            ),
        ).toBeOnTheScreen()
        expect(lastRequest().url).toBe("http://localhost:3000/api/mobile/auth/forgot-password")
        expect(lastRequest().body).toEqual({ email: "ferruccio@example.com" })
    })

    it("validates the forgot password form on the device", async () => {
        await openApp("/forgot-password")

        await fireEvent.press(await screen.findByRole("button", { name: "Enviar link" }))

        expect(await screen.findByText("Campo obrigatório")).toBeOnTheScreen()
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it("shows upcoming appointments and schedules reminders after signing in", async () => {
        const scheduledAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
        mockStore.set(TOKEN_KEY, "stored-token")
        mockAuthResponse(response(200, { expiresAt: "2027-01-01T00:00:00.000Z", user }))
        fetchMock.mockImplementation((url: string) => {
            if (url.endsWith("/api/mobile/appointments")) {
                return Promise.resolve(
                    response(200, {
                        appointments: [
                            {
                                id: "appointment-1",
                                serviceType: "INSPECTION",
                                status: "SCHEDULED",
                                scheduledAt,
                                notes: null,
                                dealership: {
                                    id: "dealer-1",
                                    name: "Lamborghini São Paulo",
                                    city: "São Paulo",
                                    country: "BR",
                                    street: "Av. Europa, 158",
                                    timeZone: "America/Sao_Paulo",
                                },
                                vehicle: null,
                            },
                        ],
                    }),
                )
            }
            return routeFetch(url)
        })
        await openApp()

        expect(await screen.findByText("Revisão programada")).toBeOnTheScreen()
        expect(screen.getByText("Lamborghini São Paulo")).toBeOnTheScreen()
        await waitFor(() => expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(2))
    })
})
