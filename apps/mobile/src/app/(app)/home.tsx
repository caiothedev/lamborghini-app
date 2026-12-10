import { useEffect, useState } from "react"
import { ScrollView, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import Button from "@/_components/ui/Button"
import { colors, fonts } from "@/_constants/theme"
import { useAuth } from "@/_contexts/AuthContext"
import { fetchAppointments, fetchVehicles, serviceTypeLabel, type Appointment, type Vehicle } from "@/_lib/customer"
import { locale, t } from "@/_lib/i18n"
import { syncReminders } from "@/_lib/notifications"

interface CustomerData {
    upcoming: Appointment[]
    vehicles: Vehicle[]
}

function formatAppointmentDate(appointment: Appointment) {
    const options: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" }
    try {
        return new Intl.DateTimeFormat(locale, { ...options, timeZone: appointment.dealership.timeZone }).format(
            new Date(appointment.scheduledAt),
        )
    } catch {
        return new Intl.DateTimeFormat(locale, options).format(new Date(appointment.scheduledAt))
    }
}

export default function CustomerHomeScreen() {
    const { user, token, signOut } = useAuth()
    const firstName = user?.name.split(" ")[0] ?? ""
    const [data, setData] = useState<CustomerData | null>(null)

    // Carrega veículos e agendamentos e reagenda os lembretes locais com os dados mais recentes
    useEffect(() => {
        if (!token) {
            return
        }
        let isActive = true

        Promise.all([fetchAppointments(token), fetchVehicles(token)])
            .then(async ([{ appointments }, { vehicles }]) => {
                if (!isActive) {
                    return
                }
                const now = Date.now()
                const upcoming = appointments.filter(
                    (appointment) =>
                        appointment.status === "SCHEDULED" && new Date(appointment.scheduledAt).getTime() >= now,
                )
                setData({ upcoming, vehicles })
                await syncReminders(appointments, vehicles).catch((error: unknown) => {
                    console.warn("Failed to schedule reminders", error)
                })
            })
            .catch((error: unknown) => {
                // A tela continua utilizável sem os dados, o próximo acesso tenta de novo
                console.warn("Failed to load customer data", error)
            })

        return () => {
            isActive = false
        }
    }, [token])

    const upcoming = data?.upcoming ?? []

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.eyebrow}>{t("header.customerArea")}</Text>
                    <Text accessibilityRole="header" style={styles.title}>
                        {t("customerArea.greeting", { name: firstName })}
                    </Text>
                    <Text style={styles.description}>{t("customerArea.description")}</Text>
                </View>

                {data && (
                    <View style={styles.section}>
                        <Text accessibilityRole="header" style={styles.sectionTitle}>
                            {t("mobile.home.upcomingAppointments")}
                        </Text>
                        {upcoming.length === 0 ? (
                            <Text style={styles.muted}>{t("mobile.home.noAppointments")}</Text>
                        ) : (
                            upcoming.map((appointment) => (
                                <View key={appointment.id} style={styles.card}>
                                    <Text style={styles.cardTitle}>{t(serviceTypeLabel(appointment.serviceType))}</Text>
                                    <Text style={styles.muted}>{formatAppointmentDate(appointment)}</Text>
                                    <Text style={styles.muted}>{appointment.dealership.name}</Text>
                                </View>
                            ))
                        )}
                    </View>
                )}

                {data && (
                    <View style={styles.section}>
                        <Text accessibilityRole="header" style={styles.sectionTitle}>
                            {t("mobile.home.vehicles")}
                        </Text>
                        {data.vehicles.length === 0 ? (
                            <Text style={styles.muted}>{t("mobile.home.noVehicles")}</Text>
                        ) : (
                            data.vehicles.map((vehicle) => (
                                <View key={vehicle.id} style={styles.card}>
                                    <Text style={styles.cardTitle}>{vehicle.nickname ?? vehicle.modelName}</Text>
                                    <Text style={styles.muted}>
                                        {t("mobile.home.mileage", {
                                            value: new Intl.NumberFormat(locale).format(vehicle.mileageKm),
                                        })}
                                    </Text>
                                </View>
                            ))
                        )}
                    </View>
                )}

                <Button label={t("auth.logout")} variant="outline" onPress={signOut} />
            </ScrollView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    container: {
        flexGrow: 1,
        gap: 32,
        paddingHorizontal: 24,
        paddingVertical: 40,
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
    section: {
        gap: 12,
    },
    sectionTitle: {
        color: colors.whiteText,
        fontSize: 22,
        fontFamily: fonts.display,
        textTransform: "uppercase",
    },
    card: {
        gap: 4,
        padding: 16,
        backgroundColor: colors.foreground,
        borderWidth: 1,
        borderColor: colors.middleground,
    },
    cardTitle: {
        color: colors.whiteText,
        fontSize: 16,
        fontWeight: "600",
    },
    muted: {
        color: colors.whiteText,
        opacity: 0.7,
        fontSize: 14,
    },
})
