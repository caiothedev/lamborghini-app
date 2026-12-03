import { fireEvent, render, screen } from "@testing-library/react-native"
import Button from "../../_components/ui/Button"

describe("Button", () => {
    it("renders the label", async () => {
        await render(<Button label="Book a service" />)

        expect(screen.getByRole("button", { name: "Book a service" })).toBeOnTheScreen()
    })

    it("calls onPress when pressed", async () => {
        const onPress = jest.fn()
        await render(<Button label="Confirm" onPress={onPress} />)

        await fireEvent.press(screen.getByRole("button", { name: "Confirm" }))

        expect(onPress).toHaveBeenCalledTimes(1)
    })

    it("does not call onPress when disabled", async () => {
        const onPress = jest.fn()
        await render(<Button label="Confirm" onPress={onPress} disabled />)

        await fireEvent.press(screen.getByRole("button", { name: "Confirm" }))

        expect(onPress).not.toHaveBeenCalled()
        expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled()
    })

    it("blocks presses and shows a spinner while loading", async () => {
        const onPress = jest.fn()
        await render(<Button label="Confirm" onPress={onPress} isLoading />)

        const button = screen.getByRole("button", { name: "Confirm" })
        await fireEvent.press(button)

        expect(onPress).not.toHaveBeenCalled()
        expect(button).toBeBusy()
        expect(screen.queryByText("Confirm")).not.toBeOnTheScreen()
    })
})
