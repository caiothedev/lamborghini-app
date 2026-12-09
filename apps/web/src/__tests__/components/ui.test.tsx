import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import Button from "@/_components/ui/Button"
import TextField from "@/_components/ui/TextField"

describe("Button", () => {
    it("is disabled and busy while loading", () => {
        render(<Button isLoading>Enviar</Button>)

        const button = screen.getByRole("button", { name: "Enviar" })
        expect(button).toBeDisabled()
        expect(button).toHaveAttribute("aria-busy", "true")
    })
})

describe("TextField", () => {
    it("links the error message to the input", () => {
        render(<TextField label="E-mail" name="email" error="Informe um e-mail válido" />)

        const input = screen.getByLabelText("E-mail")
        expect(input).toHaveAttribute("aria-invalid", "true")
        expect(input).toHaveAccessibleDescription("Informe um e-mail válido")
    })

    it("has no description without an error", () => {
        render(<TextField label="Nome" name="name" />)

        expect(screen.getByLabelText("Nome")).not.toHaveAttribute("aria-describedby")
    })
})
