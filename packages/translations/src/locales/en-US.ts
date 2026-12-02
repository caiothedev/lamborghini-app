import type { Dictionary } from "../types"

const enUS: Dictionary = {
    common: {
        brand: "Lamborghini",
        backHome: "Back to home",
    },
    header: {
        openMenu: "Open menu",
        closeMenu: "Close menu",
        home: "Home page",
        search: "Search",
    },
    errors: {
        notFound: {
            title: "Page not found",
            description: "The page you are looking for does not exist or has been moved.",
        },
        unexpected: {
            title: "Something went wrong",
            description: "An unexpected error occurred. Please try again in a moment.",
            retry: "Try again",
        },
    },
    validation: {
        required: "Required field",
        email: {
            invalid: "Enter a valid email address",
        },
        name: {
            tooShort: "Name must be at least {min} characters long",
            tooLong: "Name must be at most {max} characters long",
        },
        password: {
            tooShort: "Password must be at least {min} characters long",
            tooLong: "Password must be at most {max} characters long",
            uppercase: "Password must contain at least one uppercase letter",
            lowercase: "Password must contain at least one lowercase letter",
            number: "Password must contain at least one number",
            mismatch: "Passwords do not match",
        },
    },
}

export default enUS