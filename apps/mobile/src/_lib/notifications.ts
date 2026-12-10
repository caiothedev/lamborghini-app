import * as Notifications from "expo-notifications"
import { AndroidImportance } from "expo-notifications"
import { Platform } from "react-native"
import type { Appointment, Vehicle } from "./customer"
import { serviceTypeLabel } from "./customer"
import { locale, t } from "./i18n"

// Lembretes locais, agendados no próprio aparelho a partir dos dados da API

const HOUR_MS = 1000 * 60 * 60
const DAY_MS = HOUR_MS * 24
const IDENTIFIER_PREFIX = "lamborghini-reminder:"
export const REMINDER_CHANNEL_ID = "reminders"

export interface Reminder {
    identifier: string
    date: Date
    title: string
    body: string
    data: Record<string, string>
}

function formatTime(date: Date, timeZone: string) {
    try {
        return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone }).format(date)
    } catch {
        // Motores sem suporte ao fuso informado usam o horário do aparelho
        return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(date)
    }
}

// Monta os lembretes futuros: véspera e duas horas antes de cada agendamento, e uma semana antes da revisão vencer
export function buildReminders(appointments: readonly Appointment[], vehicles: readonly Vehicle[], now = new Date()) {
    const reminders: Reminder[] = []

    for (const appointment of appointments) {
        if (appointment.status !== "SCHEDULED") {
            continue
        }
        const scheduledAt = new Date(appointment.scheduledAt)
        const params = {
            service: t(serviceTypeLabel(appointment.serviceType)),
            time: formatTime(scheduledAt, appointment.dealership.timeZone),
            dealership: appointment.dealership.name,
        }
        const data = { kind: "appointment", appointmentId: appointment.id }

        reminders.push(
            {
                identifier: `${IDENTIFIER_PREFIX}appointment:${appointment.id}:day-before`,
                date: new Date(scheduledAt.getTime() - DAY_MS),
                title: t("mobile.notifications.appointmentTitle"),
                body: t("mobile.notifications.appointmentDayBefore", params),
                data,
            },
            {
                identifier: `${IDENTIFIER_PREFIX}appointment:${appointment.id}:soon`,
                date: new Date(scheduledAt.getTime() - 2 * HOUR_MS),
                title: t("mobile.notifications.appointmentTitle"),
                body: t("mobile.notifications.appointmentSoon", params),
                data,
            },
        )
    }

    for (const vehicle of vehicles) {
        if (!vehicle.nextServiceDueAt) {
            continue
        }
        reminders.push({
            identifier: `${IDENTIFIER_PREFIX}service-due:${vehicle.id}`,
            date: new Date(new Date(vehicle.nextServiceDueAt).getTime() - 7 * DAY_MS),
            title: t("mobile.notifications.serviceDueTitle"),
            body: t("mobile.notifications.serviceDueBody", { vehicle: vehicle.nickname ?? vehicle.modelName }),
            data: { kind: "service-due", vehicleId: vehicle.id },
        })
    }

    return reminders.filter((reminder) => reminder.date.getTime() > now.getTime())
}

let handlerConfigured = false

// Exibe o lembrete mesmo com o app aberto
export function configureNotificationHandler() {
    if (handlerConfigured) {
        return
    }
    handlerConfigured = true
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: false,
            shouldSetBadge: false,
        }),
    })
}

async function ensurePermission() {
    const current = await Notifications.getPermissionsAsync()
    if (current.granted) {
        return true
    }
    if (!current.canAskAgain) {
        return false
    }
    const requested = await Notifications.requestPermissionsAsync()
    return requested.granted
}

async function cancelOwnReminders() {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync()
    await Promise.all(
        scheduled
            .filter((request) => request.identifier.startsWith(IDENTIFIER_PREFIX))
            .map((request) => Notifications.cancelScheduledNotificationAsync(request.identifier)),
    )
}

// Substitui todos os lembretes do app pelos calculados agora, assim cancelamentos e remarcações ficam refletidos
export async function syncReminders(appointments: readonly Appointment[], vehicles: readonly Vehicle[]) {
    if (Platform.OS === "web" || !(await ensurePermission())) {
        return 0
    }

    if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
            name: t("mobile.notifications.channel"),
            importance: AndroidImportance.DEFAULT,
        })
    }

    await cancelOwnReminders()

    const reminders = buildReminders(appointments, vehicles)
    await Promise.all(
        reminders.map((reminder) =>
            Notifications.scheduleNotificationAsync({
                identifier: reminder.identifier,
                content: { title: reminder.title, body: reminder.body, data: reminder.data },
                trigger: {
                    type: Notifications.SchedulableTriggerInputTypes.DATE,
                    date: reminder.date,
                    channelId: REMINDER_CHANNEL_ID,
                },
            }),
        ),
    )

    return reminders.length
}

export async function clearReminders() {
    if (Platform.OS === "web") {
        return
    }
    await cancelOwnReminders()
}
