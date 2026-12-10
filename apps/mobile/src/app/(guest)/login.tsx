import { loginSchema } from "@lamborghini/validators"
import { Link, useRouter } from "expo-router"
import { useState } from "react"
import { StyleSheet } from "react-native"
import AuthFooterLink from "@/_components/auth/AuthFooterLink"
import AuthScreen from "@/_components/auth/AuthScreen"
import Button from "@/_components/ui/Button"
import FormMessage from "@/_components/ui/FormMessage"
import TextField from "@/_components/ui/TextField"
import { colors } from "@/_constants/theme"
import { useAuth } from "@/_contexts/AuthContext"
import { NO_ERRORS, issuesToErrors, requestErrorToErrors, type FormErrors } from "@/_lib/auth/form"
import { t, translateError } from "@/_lib/i18n"

export default function LoginScreen() {
    const { signIn } = useAuth()
    const router = useRouter()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [errors, setErrors] = useState<FormErrors>(NO_ERRORS)
    const [isPending, setIsPending] = useState(false)

    async function handleSubmit() {
        // Valida no aparelho com as mesmas regras do servidor antes de enviar
        const parsed = loginSchema.safeParse({ email, password })
        if (!parsed.success) {
            setErrors(issuesToErrors(parsed.error.issues))
            return
        }

        setErrors(NO_ERRORS)
        setIsPending(true)
        try {
            // Com sucesso o router troca para a área logada e esta tela é desmontada
            const result = await signIn(parsed.data)
            if (result === "two-factor") {
                setIsPending(false)
                router.push("/two-factor")
            }
        } catch (error) {
            setErrors(requestErrorToErrors(error))
            setIsPending(false)
        }
    }

    return (
        <AuthScreen
            title={t("auth.login.title")}
            description={t("auth.login.description")}
            footer={
                <AuthFooterLink
                    question={t("auth.login.noAccount")}
                    label={t("auth.login.createAccount")}
                    href="/register"
                />
            }
        >
            <FormMessage message={translateError(errors.formError)} />
            <TextField
                label={t("auth.fields.email")}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="emailAddress"
                returnKeyType="next"
                error={translateError(errors.fieldErrors.email)}
            />
            <TextField
                label={t("auth.fields.password")}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={handleSubmit}
                error={translateError(errors.fieldErrors.password)}
            />
            <Link href="/forgot-password" accessibilityRole="link" style={styles.forgot}>
                {t("auth.login.forgotPassword")}
            </Link>
            <Button label={t("auth.login.submit")} isLoading={isPending} onPress={handleSubmit} />
        </AuthScreen>
    )
}

const styles = StyleSheet.create({
    forgot: {
        alignSelf: "flex-end",
        color: colors.whiteText,
        opacity: 0.7,
        fontSize: 14,
        paddingVertical: 4,
    },
})
