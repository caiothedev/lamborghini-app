import { StyleSheet, Text, View } from "react-native"
import { colors } from "@/_constants/theme"

type FormMessageVariant = "error" | "success"

interface FormMessageProps {
    message?: string
    variant?: FormMessageVariant
}

// Mensagem geral do formulário, como credenciais inválidas, falha de conexão ou confirmação de envio
export default function FormMessage({ message, variant = "error" }: FormMessageProps) {
    if (!message) {
        return null
    }

    return (
        <View
            accessibilityRole={variant === "error" ? "alert" : "summary"}
            accessibilityLiveRegion="polite"
            style={[styles.container, variant === "success" && styles.success]}
        >
            <Text style={styles.text}>{message}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        borderLeftWidth: 2,
        borderLeftColor: colors.error,
        backgroundColor: colors.foreground,
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    success: {
        borderLeftColor: colors.gold,
    },
    text: {
        color: colors.whiteText,
        fontSize: 14,
    },
})
