import { useId, type TextareaHTMLAttributes } from "react"

interface TextAreaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> {
    label: string
    error?: string
}

export default function TextAreaField({ label, error, className = "", ...props }: TextAreaFieldProps) {
    const id = useId()
    const errorId = `${id}-error`

    return (
        <div className={`flex flex-col gap-2 ${className}`}>
            <label htmlFor={id} className="text-xs font-semibold uppercase tracking-widest text-white-text/70">
                {label}
            </label>
            <textarea
                id={id}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                className={`min-h-28 w-full resize-y border-b bg-transparent py-3 text-base text-white-text outline-none transition-fast focus:border-gold ${error ? "border-error" : "border-white-text/30"}`}
                {...props}
            />
            {error && (
                <p id={errorId} role="alert" className="text-sm text-error">
                    {error}
                </p>
            )}
        </div>
    )
}
