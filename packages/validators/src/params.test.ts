import { describe, expect, it } from "vitest"
import { NAME_MIN_LENGTH, PASSWORD_MAX_LENGTH } from "./auth"
import { validationMessages } from "./messages"
import { getValidationParams } from "./params"

describe("getValidationParams", () => {
    it("returns the limits used by length messages", () => {
        expect(getValidationParams(validationMessages.nameTooShort)).toEqual({ min: NAME_MIN_LENGTH })
        expect(getValidationParams(validationMessages.passwordTooLong)).toEqual({ max: PASSWORD_MAX_LENGTH })
    })

    it("returns undefined for messages without placeholders or unknown keys", () => {
        expect(getValidationParams(validationMessages.required)).toBeUndefined()
        expect(getValidationParams("auth.errors.emailTaken")).toBeUndefined()
        expect(getValidationParams("toString")).toBeUndefined()
    })
})
