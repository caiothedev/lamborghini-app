import type { ReactNode } from "react"
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { colors, fonts } from "@/_constants/theme"
import { t } from "@/_lib/i18n"

interface AuthScreenProps {
    title: string
    description: string
    children: ReactNode
    footer?: ReactNode
}

// Estrutura comum das telas de login e cadastro
export default function AuthScreen({ title, description, children, footer }: AuthScreenProps) {
    return (
        <SafeAreaView style={styles.safeArea} edges={["bottom", "left", "right"]}>
            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    <View style={styles.header}>
                        <Text style={styles.eyebrow}>{t("common.brand")}</Text>
                        <Text accessibilityRole="header" style={styles.title}>
                            {title}
                        </Text>
                        <Text style={styles.description}>{description}</Text>
                    </View>
                    <View style={styles.form}>{children}</View>
                    {footer && <View style={styles.footer}>{footer}</View>}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    flex: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        gap: 40,
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 40,
    },
    header: {
        gap: 12,
    },
    eyebrow: {
        color: colors.gold,
        fontSize: 12,
        fontWeight: "600",
        letterSpacing: 3,
        textTransform: "uppercase",
    },
    title: {
        color: colors.whiteText,
        fontSize: 40,
        lineHeight: 40,
        fontWeight: fonts.display,
        letterSpacing: -1,
        textTransform: "uppercase",
    },
    description: {
        color: colors.whiteText,
        opacity: 0.7,
        fontSize: 16,
        lineHeight: 24,
    },
    form: {
        gap: 24,
    },
    footer: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        marginTop: "auto",
    },
})
