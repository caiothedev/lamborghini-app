import { StyleSheet, Text, View } from "react-native"
import { colors } from "@/_constants/theme"

interface FormMessageProps {
    message?: string
}

// Erro geral do formulário, como credenciais inválidas ou falha de conexão
export default function FormMessage({ message }: FormMessageProps) {
    if (!message) {
        return null
    }

    return (
        <View accessibilityRole="alert" style={styles.container}>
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
    text: {
        color: colors.whiteText,
        fontSize: 14,
    },
})
