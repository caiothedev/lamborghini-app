import type { Dictionary } from "../types"

const enUS: Dictionary = {
    metadata: {
        title: "Lamborghini | Since we made it possible!",
        description: "Find Lamborghini models, new launches, the latest news, events and dealerships around the world.",
        openGraphDescription:
            "Discover Lamborghini super sports cars, see the latest launches, explore news and find dealerships.",
        imageAlt: "Lamborghini, super sports cars",
        twitterTitle: "Lamborghini | Super sports cars",
    },
    home: {
        hero: {
            eyebrow: "Performance without limits",
            cta: "Explore more",
        },
        models: {
            title: "Models",
            discover: "Discover models",
            carousel: "Carousel",
            previous: "Previous family",
            next: "Next family",
            goTo: "Show {name}",
            showcaseAlt: "{name} family models",
        },
        configure: {
            label: "Configurator",
            eyebrow: "Configure your",
            cta: "Start configuring",
        },
        dealer: {
            title: "Find dealerships",
            cta: "Find your dealer",
        },
        cta: {
            eyebrow: "Customer area",
            title: "Your Lamborghini always close by",
            description:
                "Create your account to follow your vehicles, book services and receive invitations to exclusive events.",
            primary: "Create account",
            secondary: "Sign in",
        },
    },
    catalog: {
        families: {
            revuelto: {
                description:
                    "The first V12 HPEV plug-in hybrid super sports car, with three electric motors and over 1,000 hp.",
            },
            temerario: {
                description: "A twin-turbo hybrid V8 that revs up to 10,000 rpm, made for those who live every corner.",
            },
            urus: {
                description: "The Super SUV that combines the soul of a super sports car with everyday comfort.",
            },
        },
    },
    search: {
        title: "Search",
        label: "Search the website",
        placeholder: "Models, dealerships or pages",
        submit: "Search",
        shortcuts: "Quick access",
        resultsFor: '{count} results for "{query}"',
        noResults: 'No results for "{query}". Try another term.',
        family: "{name} family",
        scheduleHere: "Book a service",
        sections: {
            models: "Models",
            dealerships: "Dealerships",
            pages: "Pages",
        },
        pages: {
            models: { title: "Models", description: "Meet the current lineup of super sports cars and Super SUVs." },
            dealerships: { title: "Dealerships", description: "Find the dealership closest to you." },
            museum: { title: "Museum", description: "The brand history told through its models." },
            configure: { title: "Configurator", description: "Build your Lamborghini your way." },
            appointments: {
                title: "Book a service",
                description: "Choose the dealership, date and service for your vehicle.",
            },
            support: { title: "Support", description: "Get answers and talk to our team." },
            garage: { title: "Garage", description: "Follow the vehicles linked to your account." },
            profile: { title: "Profile", description: "Account details, email verification and security." },
            terms: { title: "Terms of use", description: "Platform usage rules." },
            contact: { title: "Contact us", description: "Ways to get in touch with the brand." },
        },
    },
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
            appointments: "Appointments",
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
    appointments: {
        title: "Appointments",
        description: "Follow your scheduled inspections and services at the dealerships.",
        new: "New appointment",
        empty: "You have no upcoming appointments.",
        upcoming: "Upcoming",
        history: "History",
        cancel: "Cancel appointment",
        cancelled: "Appointment cancelled",
        status: {
            SCHEDULED: "Scheduled",
            CANCELLED: "Cancelled",
            COMPLETED: "Completed",
        },
        serviceTypes: {
            INSPECTION: "Scheduled inspection",
            MAINTENANCE: "Maintenance",
            TIRES: "Tires and wheels",
            BODYWORK: "Bodywork and paint",
            DIAGNOSTICS: "Electronic diagnostics",
        },
        form: {
            title: "Book a service",
            description: "Choose the dealership, the service and the best time for you.",
            dealership: "Dealership",
            selectDealership: "Select a dealership",
            service: "Service",
            selectService: "Select a service",
            vehicle: "Vehicle",
            noVehicle: "No specific vehicle",
            date: "Date",
            time: "Time",
            selectDateFirst: "Choose the dealership and the date to see the available times.",
            loadingSlots: "Looking for available times",
            noSlots: "There are no available times on this date. Choose a business day within the next 90 days.",
            localTime: "Times shown in the dealership local time zone.",
            notes: "Notes",
            submit: "Confirm appointment",
            success: "Appointment confirmed. You will receive a reminder before the scheduled time.",
            back: "Back to appointments",
        },
        errors: {
            dealershipNotFound: "This dealership is not available for appointments.",
            vehicleNotFound: "Vehicle not found.",
            slotUnavailable: "This time is no longer available. Choose another one.",
            notFound: "Appointment not found.",
            cannotCancel: "This appointment can no longer be cancelled.",
        },
    },
    vehicles: {
        errors: {
            notFound: "Vehicle not found.",
        },
    },
    dealerships: {
        errors: {
            notFound: "Dealership not found.",
        },
    },
    events: {
        errors: {
            notFound: "Event not found.",
        },
    },
    profile: {
        title: "Profile",
        description: "Manage your account details and security.",
        account: "Account",
        emailVerified: "Email verified",
        emailNotVerified: "Email not verified",
        resendVerification: "Resend verification email",
        verificationSent: "We sent a new verification link to your email.",
        verificationTooSoon: "Wait a minute before requesting a new link.",
    },
    emailVerification: {
        title: "Confirm your email",
        description: "Confirm your account email address to receive important notices.",
        submit: "Confirm email",
        success: "Email confirmed successfully.",
        invalidTitle: "Invalid link",
        invalidDescription:
            "This verification link has expired or was already used. Request a new one on your profile page.",
        continue: "Go to the customer area",
    },
    twoFactor: {
        title: "Two-step verification",
        description:
            "Besides the password, ask for a code from an authenticator app (Google Authenticator, 1Password and similar) on every sign in.",
        enabled: "Enabled",
        disabled: "Disabled",
        enable: "Enable two-step verification",
        setupTitle: "Set up the authenticator app",
        setupDescription:
            "Scan the QR code with the authenticator app or type the key manually. Then enter the 6-digit code it generates.",
        secretLabel: "Setup key",
        qrAlt: "QR code to set up the authenticator app",
        code: "Verification code",
        confirm: "Confirm and enable",
        cancelSetup: "Cancel setup",
        enabledSuccess: "Two-step verification enabled.",
        recoveryTitle: "Recovery codes",
        recoveryDescription:
            "Keep these codes in a safe place. Each one can be used only once if you lose access to the app.",
        recoveryRemaining: "Available recovery codes: {count}",
        done: "Done",
        disable: "Disable two-step verification",
        disableDescription: "To disable it, confirm your password and a code from the authenticator app.",
        disabledSuccess: "Two-step verification disabled.",
        login: {
            title: "Two-step verification",
            description: "Enter the 6-digit code from the authenticator app or one of your recovery codes.",
            submit: "Verify",
        },
        errors: {
            invalidCode: "Invalid code. Check the app and try again.",
            expired: "The verification has expired. Sign in again to continue.",
            tooManyAttempts: "Too many attempts. Sign in again to continue.",
            setupExpired: "The setup has expired. Start again.",
            invalidPassword: "Incorrect password",
        },
    },
    mobile: {
        home: {
            upcomingAppointments: "Upcoming appointments",
            noAppointments: "No upcoming appointments.",
            vehicles: "Your vehicles",
            noVehicles: "No vehicles linked to your account.",
            mileage: "{value} km",
        },
        notifications: {
            channel: "Reminders",
            appointmentTitle: "Appointment reminder",
            appointmentDayBefore: "{service} tomorrow at {time} at {dealership}.",
            appointmentSoon: "{service} today at {time} at {dealership}.",
            serviceDueTitle: "Service due soon",
            serviceDueBody: "The service for your {vehicle} is due in 7 days. Book it in the app.",
        },
        twoFactor: {
            useRecovery: "Lost access to the app? Enter a recovery code in the same field.",
        },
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
        date: {
            invalid: "Enter a valid date",
        },
        time: {
            invalid: "Choose a valid time",
        },
        notes: {
            tooLong: "Notes must be at most {max} characters long",
        },
        totp: {
            invalid: "Enter the 6-digit code or a recovery code",
        },
    },
}

export default enUS
