import type { ButtonHTMLAttributes } from "react"

type ButtonVariant = "primary" | "outline"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant
    isLoading?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
    primary: "bg-white-background text-black-text border-white-background hover:bg-gold hover:border-gold",
    outline: "bg-transparent text-white-text border-white-text hover:bg-white-background hover:text-black-text",
}

export default function Button({
    variant = "primary",
    isLoading = false,
    type = "button",
    disabled,
    className = "",
    children,
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            disabled={disabled || isLoading}
            aria-busy={isLoading}
            className={`relative inline-flex items-center justify-center gap-2 border px-6 py-3 text-sm font-semibold uppercase tracking-widest transition-fast active:scale-98 disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${className}`}
            {...props}
        >
            {/* O texto fica invisível durante o carregamento para o botão não mudar de largura */}
            <span className={isLoading ? "invisible" : undefined}>{children}</span>
            {isLoading && (
                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                    <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                </span>
            )}
        </button>
    )
}
