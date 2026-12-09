import { useRouter } from "expo-router"
import { StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import Button from "@/_components/ui/Button"
import { colors, fonts } from "@/_constants/theme"
import { t } from "@/_lib/i18n"

export default function WelcomeScreen() {
    const router = useRouter()

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.hero}>
                <Text accessibilityRole="header" style={styles.title}>
                    {t("common.brand")}
                </Text>
                <Text style={styles.tagline}>{t("footer.tagline")}</Text>
            </View>
            <View style={styles.actions}>
                <Button label={t("auth.login.submit")} onPress={() => router.push("/login")} />
                <Button
                    label={t("auth.login.createAccount")}
                    variant="outline"
                    onPress={() => router.push("/register")}
                />
            </View>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "space-between",
        paddingHorizontal: 24,
        paddingVertical: 40,
        backgroundColor: colors.background,
    },
    hero: {
        flex: 1,
        justifyContent: "center",
        gap: 16,
    },
    title: {
        color: colors.whiteText,
        fontSize: 54,
        lineHeight: 54,
        fontFamily: fonts.display,
        letterSpacing: -2,
        textTransform: "uppercase",
    },
    tagline: {
        color: colors.whiteText,
        opacity: 0.7,
        fontSize: 16,
        lineHeight: 24,
        maxWidth: 320,
    },
    actions: {
        gap: 12,
    },
})
