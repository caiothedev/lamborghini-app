import { ActivityIndicator, Pressable, StyleSheet, Text, type PressableProps } from "react-native"
import { colors } from "@/_constants/theme"
import { t } from "@/_lib/i18n"

export type ButtonVariant = "primary" | "outline"

interface ButtonProps extends Omit<PressableProps, "children"> {
    label: string
    variant?: ButtonVariant
    isLoading?: boolean
}

export default function Button({
    label,
    variant = "primary",
    isLoading = false,
    disabled,
    style,
    ...props
}: ButtonProps) {
    const isOutline = variant === "outline"
    const isDisabled = Boolean(disabled) || isLoading

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ disabled: isDisabled, busy: isLoading }}
            disabled={isDisabled}
            style={(state) => [
                styles.base,
                isOutline ? styles.outline : styles.primary,
                state.pressed && styles.pressed,
                isDisabled && !isLoading && styles.disabled,
                typeof style === "function" ? style(state) : style,
            ]}
            {...props}
        >
            {isLoading ? (
                <ActivityIndicator
                    accessibilityLabel={t("auth.loading")}
                    color={isOutline ? colors.whiteText : colors.blackText}
                    style={styles.indicator}
                />
            ) : (
                <Text style={[styles.label, isOutline ? styles.outlineLabel : styles.primaryLabel]}>{label}</Text>
            )}
        </Pressable>
    )
}

const styles = StyleSheet.create({
    base: {
        paddingVertical: 14,
        paddingHorizontal: 24,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
    },
    primary: {
        backgroundColor: colors.gold,
        borderColor: colors.gold,
    },
    outline: {
        backgroundColor: "transparent",
        borderColor: colors.whiteText,
    },
    pressed: {
        opacity: 0.8,
    },
    disabled: {
        opacity: 0.4,
    },
    indicator: {
        height: 17,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        letterSpacing: 1,
        textTransform: "uppercase",
    },
    primaryLabel: {
        color: colors.blackText,
    },
    outlineLabel: {
        color: colors.whiteText,
    },
})
