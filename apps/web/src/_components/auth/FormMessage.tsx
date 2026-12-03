interface FormMessageProps {
    message?: string
}

// Erro geral do formulário, anunciado para leitores de tela assim que aparece
export default function FormMessage({ message }: FormMessageProps) {
    if (!message) {
        return null
    }

    return (
        <p role="alert" className="border-l-2 border-error bg-error/10 px-4 py-3 text-sm">
            {message}
        </p>
    )
}