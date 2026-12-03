import { useId, useState } from "react"
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native"
import { colors } from "@/_constants/theme"

interface TextFieldProps extends Omit<TextInputProps, "style"> {
    label: string
    error?: string
}

export default function TextField({ label, error, onFocus, onBlur, ...props }: TextFieldProps) {
    const id = useId()
    const [isFocused, setIsFocused] = useState(false)

    return (
        <View style={styles.container}>
            <Text nativeID={`${id}-label`} style={styles.label}>
                {label}
            </Text>
            <TextInput
                accessibilityLabel={label}
                accessibilityLabelledBy={`${id}-label`}
                accessibilityHint={error}
                aria-invalid={Boolean(error)}
                selectionColor={colors.gold}
                style={[styles.input, isFocused && styles.focused, Boolean(error) && styles.invalid]}
                onFocus={(event) => {
                    setIsFocused(true)
                    onFocus?.(event)
                }}
                onBlur={(event) => {
                    setIsFocused(false)
                    onBlur?.(event)
                }}
                {...props}
            />
            {error && (
                <Text accessibilityRole="alert" style={styles.error}>
                    {error}
                </Text>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        gap: 8,
    },
    label: {
        color: colors.whiteText,
        opacity: 0.7,
        fontSize: 12,
        fontWeight: "600",
        letterSpacing: 2,
        textTransform: "uppercase",
    },
    input: {
        color: colors.whiteText,
        fontSize: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255, 255, 255, 0.3)",
    },
    focused: {
        borderBottomColor: colors.gold,
    },
    invalid: {
        borderBottomColor: colors.error,
    },
    error: {
        color: colors.error,
        fontSize: 14,
    },
})
