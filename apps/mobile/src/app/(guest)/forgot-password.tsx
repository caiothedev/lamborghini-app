import { forgotPasswordSchema } from "@lamborghini/validators"
import { useState } from "react"
import AuthFooterLink from "@/_components/auth/AuthFooterLink"
import AuthScreen from "@/_components/auth/AuthScreen"
import Button from "@/_components/ui/Button"
import FormMessage from "@/_components/ui/FormMessage"
import TextField from "@/_components/ui/TextField"
import { requestPasswordReset } from "@/_lib/auth/client"
import { NO_ERRORS, issuesToErrors, requestErrorToErrors, type FormErrors } from "@/_lib/auth/form"
import { t, translateError } from "@/_lib/i18n"

export default function ForgotPasswordScreen() {
    const [email, setEmail] = useState("")
    const [errors, setErrors] = useState<FormErrors>(NO_ERRORS)
    const [isPending, setIsPending] = useState(false)
    const [isSent, setIsSent] = useState(false)

    async function handleSubmit() {
        const parsed = forgotPasswordSchema.safeParse({ email })
        if (!parsed.success) {
            setErrors(issuesToErrors(parsed.error.issues))
            return
        }

        setErrors(NO_ERRORS)
        setIsPending(true)
        try {
            await requestPasswordReset(parsed.data)
            // O servidor responde igual para e-mails cadastrados ou não, o app só confirma o envio
            setIsSent(true)
        } catch (error) {
            setErrors(requestErrorToErrors(error))
        } finally {
            setIsPending(false)
        }
    }

    return (
        <AuthScreen
            title={t("auth.forgotPassword.title")}
            description={t("auth.forgotPassword.description")}
            footer={
                <AuthFooterLink
                    question={t("auth.forgotPassword.rememberedPassword")}
                    label={t("auth.forgotPassword.backToLogin")}
                    href="/login"
                />
            }
        >
            {isSent ? (
                <FormMessage variant="success" message={t("auth.forgotPassword.success")} />
            ) : (
                <>
                    <FormMessage message={translateError(errors.formError)} />
                    <TextField
                        label={t("auth.fields.email")}
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        autoComplete="email"
                        keyboardType="email-address"
                        textContentType="emailAddress"
                        returnKeyType="send"
                        onSubmitEditing={handleSubmit}
                        error={translateError(errors.fieldErrors.email)}
                    />
                    <Button label={t("auth.forgotPassword.submit")} isLoading={isPending} onPress={handleSubmit} />
                </>
            )}
        </AuthScreen>
    )
}
