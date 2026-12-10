import { useId, type SelectHTMLAttributes } from "react"

interface SelectOption {
    value: string
    label: string
}

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> {
    label: string
    options: readonly SelectOption[]
    placeholder?: string
    error?: string
}

export default function SelectField({
    label,
    options,
    placeholder,
    error,
    className = "",
    ...props
}: SelectFieldProps) {
    const id = useId()
    const errorId = `${id}-error`

    return (
        <div className={`flex flex-col gap-2 ${className}`}>
            <label htmlFor={id} className="text-xs font-semibold uppercase tracking-widest text-white-text/70">
                {label}
            </label>
            <select
                id={id}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                className={`w-full border-b bg-background py-3 text-base text-white-text outline-none transition-fast focus:border-gold ${error ? "border-error" : "border-white-text/30"}`}
                {...props}
            >
                {placeholder !== undefined && <option value="">{placeholder}</option>}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {error && (
                <p id={errorId} role="alert" className="text-sm text-error">
                    {error}
                </p>
            )}
        </div>
    )
}
