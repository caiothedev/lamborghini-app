import type { TranslationKey } from "@lamborghini/translations"
import { API_URL } from "./config"

// Mesmo formato de erro que a API devolve, cada mensagem é uma chave de tradução
export interface ApiErrorBody {
    fieldErrors?: Partial<Record<string, TranslationKey>>
    formError?: TranslationKey
}

export class ApiError extends Error {
    constructor(
        readonly status: number,
        readonly body: ApiErrorBody,
    ) {
        super(`Request failed with status ${status}`)
        this.name = "ApiError"
    }

    // Status 0 indica que a requisição nem chegou ao servidor
    get isNetworkError() {
        return this.status === 0
    }
}

interface RequestOptions {
    method?: "GET" | "POST"
    body?: unknown
    token?: string | null
}

function isErrorBody(value: unknown): value is { error: ApiErrorBody } {
    return typeof value === "object" && value !== null && "error" in value && typeof value.error === "object"
}

export async function apiRequest<T>(path: string, { method = "GET", body, token }: RequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = { Accept: "application/json" }
    if (body !== undefined) {
        headers["Content-Type"] = "application/json"
    }
    if (token) {
        headers.Authorization = `Bearer ${token}`
    }

    let response: Response
    try {
        response = await fetch(`${API_URL}${path}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
        })
    } catch {
        throw new ApiError(0, { formError: "auth.errors.network" })
    }

    // Respostas sem conteúdo, como a do logout
    if (response.status === 204) {
        return undefined as T
    }

    const data: unknown = await response.json().catch(() => null)

    if (!response.ok) {
        throw new ApiError(response.status, isErrorBody(data) ? data.error : { formError: "auth.errors.unexpected" })
    }

    return data as T
}
