import { ApiError, apiRequest } from "@/_lib/api"

const fetchMock = jest.fn()
global.fetch = fetchMock

function response(status: number, body?: unknown) {
    return { ok: status >= 200 && status < 300, status, json: async () => body }
}

beforeEach(() => {
    fetchMock.mockReset()
})

describe("apiRequest", () => {
    it("sends json bodies and the bearer token", async () => {
        fetchMock.mockResolvedValue(response(200, { value: 1 }))

        const result = await apiRequest("/api/test", { method: "POST", body: { a: 1 }, token: "abc" })

        expect(result).toEqual({ value: 1 })
        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:3000/api/test",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ a: 1 }),
                headers: expect.objectContaining({ Authorization: "Bearer abc", "Content-Type": "application/json" }),
            }),
        )
    })

    it("resolves empty responses as undefined", async () => {
        fetchMock.mockResolvedValue(response(204))

        await expect(apiRequest("/api/test")).resolves.toBeUndefined()
    })

    it("exposes the error body returned by the api", async () => {
        fetchMock.mockResolvedValue(response(401, { error: { formError: "auth.errors.invalidCredentials" } }))

        const error = await apiRequest("/api/test").catch((reason: unknown) => reason)

        expect(error).toBeInstanceOf(ApiError)
        expect(error).toMatchObject({ status: 401, body: { formError: "auth.errors.invalidCredentials" } })
    })

    it("falls back to a generic error when the body is unknown", async () => {
        fetchMock.mockResolvedValue(response(500, "oops"))

        await expect(apiRequest("/api/test")).rejects.toMatchObject({ body: { formError: "auth.errors.unexpected" } })
    })

    it("reports network failures with status 0", async () => {
        fetchMock.mockRejectedValue(new TypeError("Network request failed"))

        const error = await apiRequest("/api/test").catch((reason: unknown) => reason)

        expect(error).toMatchObject({ status: 0, isNetworkError: true, body: { formError: "auth.errors.network" } })
    })
})
