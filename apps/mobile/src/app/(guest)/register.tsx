import { registerSchema } from "@lamborghini/validators"
import { useState } from "react"
import AuthFooterLink from "@/_components/auth/AuthFooterLink"
import AuthScreen from "@/_components/auth/AuthScreen"
import Button from "@/_components/ui/Button"
import FormMessage from "@/_components/ui/FormMessage"
import TextField from "@/_components/ui/TextField"
import { useAuth } from "@/_contexts/AuthContext"
import { NO_ERRORS, issuesToErrors, requestErrorToErrors, type AuthField, type FormErrors } from "@/_lib/auth/form"
import { t, translateError } from "@/_lib/i18n"

type RegisterValues = Record<Exclude<AuthField, "code">, string>

const EMPTY_VALUES: RegisterValues = { name: "", email: "", password: "", confirmPassword: "" }

export default function RegisterScreen() {
    const { signUp } = useAuth()
    const [values, setValues] = useState<RegisterValues>(EMPTY_VALUES)
    const [errors, setErrors] = useState<FormErrors>(NO_ERRORS)
    const [isPending, setIsPending] = useState(false)

    function update(field: AuthField) {
        return (text: string) => setValues((current) => ({ ...current, [field]: text }))
    }

    async function handleSubmit() {
        // Valida no aparelho com as mesmas regras do servidor antes de enviar
        const parsed = registerSchema.safeParse(values)
        if (!parsed.success) {
            setErrors(issuesToErrors(parsed.error.issues))
            return
        }

        setErrors(NO_ERRORS)
        setIsPending(true)
        try {
            // Com sucesso o router troca para a área logada e esta tela é desmontada
            await signUp(parsed.data)
        } catch (error) {
            setErrors(requestErrorToErrors(error))
            setIsPending(false)
        }
    }

    return (
        <AuthScreen
            title={t("auth.register.title")}
            description={t("auth.register.description")}
            footer={
                <AuthFooterLink
                    question={t("auth.register.hasAccount")}
                    label={t("auth.register.signIn")}
                    href="/login"
                />
            }
        >
            <FormMessage message={translateError(errors.formError)} />
            <TextField
                label={t("auth.fields.name")}
                value={values.name}
                onChangeText={update("name")}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                error={translateError(errors.fieldErrors.name)}
            />
            <TextField
                label={t("auth.fields.email")}
                value={values.email}
                onChangeText={update("email")}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="emailAddress"
                error={translateError(errors.fieldErrors.email)}
            />
            <TextField
                label={t("auth.fields.password")}
                value={values.password}
                onChangeText={update("password")}
                secureTextEntry
                autoComplete="new-password"
                textContentType="newPassword"
                error={translateError(errors.fieldErrors.password)}
            />
            <TextField
                label={t("auth.fields.confirmPassword")}
                value={values.confirmPassword}
                onChangeText={update("confirmPassword")}
                secureTextEntry
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="go"
                onSubmitEditing={handleSubmit}
                error={translateError(errors.fieldErrors.confirmPassword)}
            />
            <Button label={t("auth.register.submit")} isLoading={isPending} onPress={handleSubmit} />
        </AuthScreen>
    )
}
