import { ApiError } from "@/_lib/api"
import { issuesToErrors, requestErrorToErrors } from "@/_lib/auth/form"

describe("issuesToErrors", () => {
    it("keeps only the first issue of each known field", () => {
        const errors = issuesToErrors([
            { path: ["password"], message: "validation.password.tooShort" },
            { path: ["password"], message: "validation.password.number" },
            { path: ["unknown"], message: "validation.required" },
        ])

        expect(errors).toEqual({ fieldErrors: { password: "validation.password.tooShort" } })
    })
})

describe("requestErrorToErrors", () => {
    it("maps api field errors", () => {
        const errors = requestErrorToErrors(new ApiError(409, { fieldErrors: { email: "auth.errors.emailTaken" } }))

        expect(errors).toEqual({ fieldErrors: { email: "auth.errors.emailTaken" }, formError: undefined })
    })

    it("keeps the form error from the api", () => {
        const errors = requestErrorToErrors(new ApiError(0, { formError: "auth.errors.network" }))

        expect(errors.formError).toBe("auth.errors.network")
    })

    it("uses a generic message for unknown failures", () => {
        expect(requestErrorToErrors(new Error("boom")).formError).toBe("auth.errors.unexpected")
        expect(requestErrorToErrors(new ApiError(500, {})).formError).toBe("auth.errors.unexpected")
    })
})
