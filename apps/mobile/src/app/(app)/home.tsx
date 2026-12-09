import { StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import Button from "@/_components/ui/Button"
import { colors, fonts } from "@/_constants/theme"
import { useAuth } from "@/_contexts/AuthContext"
import { t } from "@/_lib/i18n"

export default function CustomerHomeScreen() {
    const { user, signOut } = useAuth()
    const firstName = user?.name.split(" ")[0] ?? ""

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.eyebrow}>{t("header.customerArea")}</Text>
                <Text accessibilityRole="header" style={styles.title}>
                    {t("customerArea.greeting", { name: firstName })}
                </Text>
                <Text style={styles.description}>{t("customerArea.description")}</Text>
            </View>
            <Button label={t("auth.logout")} variant="outline" onPress={signOut} />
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
        fontFamily: fonts.display,
        letterSpacing: -1,
        textTransform: "uppercase",
    },
    description: {
        color: colors.whiteText,
        opacity: 0.7,
        fontSize: 16,
        lineHeight: 24,
    },
})
