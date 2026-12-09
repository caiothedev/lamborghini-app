type FormMessageVariant = "error" | "success"

interface FormMessageProps {
    message?: string
    variant?: FormMessageVariant
}

const variantClasses: Record<FormMessageVariant, string> = {
    error: "border-error bg-error/10",
    success: "border-gold bg-gold/10",
}

// Mensagem geral do formulário, anunciada para leitores de tela assim que aparece
export default function FormMessage({ message, variant = "error" }: FormMessageProps) {
    if (!message) {
        return null
    }

    return (
        <p
            role={variant === "error" ? "alert" : "status"}
            className={`border-l-2 px-4 py-3 text-sm ${variantClasses[variant]}`}
        >
            {message}
        </p>
    )
}
