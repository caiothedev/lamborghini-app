import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { ActivityIndicator, StyleSheet, View } from "react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { colors } from "@/_constants/theme"
import { AuthProvider, useAuth } from "@/_contexts/AuthContext"
import { t } from "@/_lib/i18n"

function RootNavigator() {
    const { status } = useAuth()

    if (status === "loading") {
        return (
            <View style={styles.loading}>
                <ActivityIndicator accessibilityLabel={t("auth.loading")} color={colors.gold} size="large" />
            </View>
        )
    }

    return (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Protected guard={status === "authenticated"}>
                <Stack.Screen name="(app)" />
            </Stack.Protected>
            <Stack.Protected guard={status === "guest"}>
                <Stack.Screen name="(guest)" />
            </Stack.Protected>
        </Stack>
    )
}

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            <AuthProvider>
                <StatusBar style="light" />
                <RootNavigator />
            </AuthProvider>
        </SafeAreaProvider>
    )
}

const styles = StyleSheet.create({
    loading: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.background,
    },
})