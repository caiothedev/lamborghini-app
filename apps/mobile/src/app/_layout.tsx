import { useFonts } from "expo-font"
import { Stack } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import { StatusBar } from "expo-status-bar"
import { useEffect } from "react"
import { ActivityIndicator, StyleSheet, View } from "react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { colors, fonts } from "@/_constants/theme"
import { AuthProvider, useAuth } from "@/_contexts/AuthContext"
import { t } from "@/_lib/i18n"
import { configureNotificationHandler } from "@/_lib/notifications"

SplashScreen.preventAutoHideAsync().catch(() => undefined)
configureNotificationHandler()

const fontAssets = {
    [fonts.display]: require("../../assets/fonts/LamboType.ttf"),
    [fonts.accent]: require("../../assets/fonts/LaMacchina.ttf"),
}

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
    const [fontsLoaded, fontError] = useFonts(fontAssets)
    // Uma falha ao carregar as fontes não pode travar o app, as telas seguem com a fonte do sistema
    const isReady = fontsLoaded || fontError !== null

    useEffect(() => {
        if (isReady) {
            SplashScreen.hideAsync().catch(() => undefined)
        }
    }, [isReady])

    if (!isReady) {
        return null
    }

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
