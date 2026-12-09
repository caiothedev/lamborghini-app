import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { t } from "@/_lib/i18n"

// As server actions acessam o banco, nos testes de interface basta substituí-las
vi.mock("@/_lib/auth/actions", () => ({
    login: vi.fn(async () => ({})),
    register: vi.fn(async () => ({})),
    forgotPassword: vi.fn(async () => ({})),
    resetPassword: vi.fn(async () => ({})),
}))

const { default: LoginForm } = await import("@/_components/auth/LoginForm")
const { default: RegisterForm } = await import("@/_components/auth/RegisterForm")
const { default: ForgotPasswordForm } = await import("@/_components/auth/ForgotPasswordForm")
const { default: ResetPasswordForm } = await import("@/_components/auth/ResetPasswordForm")

describe("LoginForm", () => {
    it("renders labelled fields and the submit button", () => {
        render(<LoginForm />)

        expect(screen.getByLabelText(t("auth.fields.email"))).toHaveAttribute("autocomplete", "email")
        expect(screen.getByLabelText(t("auth.fields.password"))).toHaveAttribute("type", "password")
        expect(screen.getByRole("button", { name: t("auth.login.submit") })).toHaveAttribute("type", "submit")
    })

    it("keeps the callback url in a hidden field", () => {
        const { container } = render(<LoginForm callbackUrl="/home/garage" />)

        expect(container.querySelector('input[name="callbackUrl"]')).toHaveValue("/home/garage")
    })
})

describe("RegisterForm", () => {
    it("asks for name, email, password and confirmation", () => {
        render(<RegisterForm />)

        expect(screen.getByLabelText(t("auth.fields.name"))).toBeInTheDocument()
        expect(screen.getByLabelText(t("auth.fields.email"))).toBeInTheDocument()
        expect(screen.getByLabelText(t("auth.fields.password"))).toHaveAttribute("autocomplete", "new-password")
        expect(screen.getByLabelText(t("auth.fields.confirmPassword"))).toBeInTheDocument()
    })
})

describe("ForgotPasswordForm", () => {
    it("asks only for the email", () => {
        render(<ForgotPasswordForm />)

        expect(screen.getByLabelText(t("auth.fields.email"))).toHaveAttribute("autocomplete", "email")
        expect(screen.getByRole("button", { name: t("auth.forgotPassword.submit") })).toHaveAttribute("type", "submit")
    })
})

describe("ResetPasswordForm", () => {
    it("keeps the token in a hidden field and asks for the new password twice", () => {
        const { container } = render(<ResetPasswordForm token="reset-token" />)

        expect(container.querySelector('input[name="token"]')).toHaveValue("reset-token")
        expect(screen.getByLabelText(t("auth.fields.password"))).toHaveAttribute("autocomplete", "new-password")
        expect(screen.getByLabelText(t("auth.fields.confirmPassword"))).toBeInTheDocument()
    })
})
