import type { Dictionary } from "../types"

const enUS: Dictionary = {
    common: {
        brand: "Lamborghini",
        backHome: "Back to home",
    },
    header: {
        openMenu: "Open menu",
        menu: "Menu",
        closeMenu: "Close menu",
        home: "Home page",
        search: "Search",
        customerArea: "Customer area",
    },
    menu: {
        label: "Main menu",
        primary: {
            models: "Models",
            dealerships: "Dealerships",
            museum: "Museum",
        },
        customerArea: {
            title: "Customer area",
            dashboard: "Dashboard",
            garage: "Garage",
            profile: "Profile",
        },
        help: {
            title: "Help",
            search: "Search",
            support: "Support",
            terms: "Terms of use",
        },
    },
    footer: {
        label: "Footer",
        tagline: "Super sports cars that defy the impossible since 1963.",
        discover: "Discover",
        backToTop: "Back to top",
        copyright: "© {year} Lamborghini. All rights reserved.",
        disclaimer: "Study project with no official affiliation with Automobili Lamborghini S.p.A.",
    },
    auth: {
        fields: {
            name: "Name",
            email: "Email",
            password: "Password",
            confirmPassword: "Confirm password",
        },
        login: {
            title: "Access your account",
            description: "Sign in to follow your vehicles, appointments and orders.",
            submit: "Sign in",
            forgotPassword: "Forgot my password",
            noAccount: "Do not have an account yet?",
            createAccount: "Create account",
        },
        register: {
            title: "Create your account",
            description: "Sign up to configure, follow and manage your vehicles.",
            submit: "Create account",
            hasAccount: "Already have an account?",
            signIn: "Sign in",
        },
        forgotPassword: {
            title: "Recover your password",
            description: "Enter the email of your account and we will send you a link to create a new password.",
            submit: "Send link",
            success: "If an account exists for this email, you will receive a link to reset your password shortly.",
            rememberedPassword: "Remembered your password?",
            backToLogin: "Back to sign in",
        },
        resetPassword: {
            title: "Create a new password",
            description: "Choose a strong password that you have not used on this account before.",
            submit: "Save new password",
            success: "Password changed successfully. Sign in with your new password to continue.",
            invalidTitle: "Invalid link",
            invalidDescription: "This reset link has expired or has already been used. Request a new one to continue.",
            requestNewLink: "Request a new link",
        },
        logout: "Sign out",
        loading: "Loading",
        errors: {
            invalidCredentials: "Incorrect email or password",
            emailTaken: "This email is already registered",
            unexpected: "We could not complete this right now. Please try again in a moment.",
            sessionExpired: "Your session has expired. Sign in again to continue.",
            invalidResetToken: "This reset link has expired or has already been used. Request a new one.",
            network: "We could not reach the server. Check your connection.",
        },
    },
    customerArea: {
        greeting: "Hello, {name}",
        description: "This is your exclusive space to follow vehicles, appointments and orders.",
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
