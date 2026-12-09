import { twoFactorLoginSchema } from "@lamborghini/validators"
import { Redirect } from "expo-router"
import { useState } from "react"
import { StyleSheet, Text } from "react-native"
import AuthFooterLink from "@/_components/auth/AuthFooterLink"
import AuthScreen from "@/_components/auth/AuthScreen"
import Button from "@/_components/ui/Button"
import FormMessage from "@/_components/ui/FormMessage"
import TextField from "@/_components/ui/TextField"
import { colors } from "@/_constants/theme"
import { useAuth } from "@/_contexts/AuthContext"
import { NO_ERRORS, issuesToErrors, requestErrorToErrors, type FormErrors } from "@/_lib/auth/form"
import { t, translateError } from "@/_lib/i18n"

export default function TwoFactorScreen() {
    const { verifyTwoFactor, hasPendingTwoFactor } = useAuth()
    const [code, setCode] = useState("")
    const [errors, setErrors] = useState<FormErrors>(NO_ERRORS)
    const [isPending, setIsPending] = useState(false)

    // Sem desafio pendente, por exemplo depois de expirar, o usuário volta para o login
    if (!hasPendingTwoFactor && !errors.formError) {
        return <Redirect href="/login" />
    }

    async function handleSubmit() {
        const parsed = twoFactorLoginSchema.safeParse({ code })
        if (!parsed.success) {
            setErrors(issuesToErrors(parsed.error.issues))
            return
        }

        setErrors(NO_ERRORS)
        setIsPending(true)
        try {
            // Com sucesso o router troca para a área logada e esta tela é desmontada
            await verifyTwoFactor(parsed.data.code)
        } catch (error) {
            setErrors(requestErrorToErrors(error))
            setIsPending(false)
        }
    }

    return (
        <AuthScreen
            title={t("twoFactor.login.title")}
            description={t("twoFactor.login.description")}
            footer={<AuthFooterLink label={t("auth.forgotPassword.backToLogin")} href="/login" />}
        >
            <FormMessage message={translateError(errors.formError)} />
            {hasPendingTwoFactor && (
                <>
                    <TextField
                        label={t("twoFactor.code")}
                        value={code}
                        onChangeText={setCode}
                        autoCapitalize="characters"
                        autoComplete="one-time-code"
                        textContentType="oneTimeCode"
                        returnKeyType="go"
                        onSubmitEditing={handleSubmit}
                        error={translateError(errors.fieldErrors.code)}
                    />
                    <Text style={styles.hint}>{t("mobile.twoFactor.useRecovery")}</Text>
                    <Button label={t("twoFactor.login.submit")} isLoading={isPending} onPress={handleSubmit} />
                </>
            )}
        </AuthScreen>
    )
}

const styles = StyleSheet.create({
    hint: {
        color: colors.whiteText,
        opacity: 0.6,
        fontSize: 13,
        lineHeight: 18,
    },
})
