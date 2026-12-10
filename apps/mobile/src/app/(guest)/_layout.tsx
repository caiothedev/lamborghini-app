import { Stack } from "expo-router"
import { colors } from "@/_constants/theme"

export default function GuestLayout() {
    return (
        <Stack
            screenOptions={{
                headerTransparent: true,
                headerTitle: "",
                headerTintColor: colors.whiteText,
                headerShadowVisible: false,
                headerBackButtonDisplayMode: "minimal",
                contentStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="login" />
            <Stack.Screen name="register" />
            <Stack.Screen name="forgot-password" />
            <Stack.Screen name="two-factor" />
        </Stack>
    )
}
