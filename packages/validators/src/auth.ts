import { z } from "zod"
import { validationMessages as messages } from "./messages"

export const NAME_MIN_LENGTH = 2
export const NAME_MAX_LENGTH = 100
export const PASSWORD_MIN_LENGTH = 8
// Limite do bcrypt, bytes acima disso são ignorados no hash
export const PASSWORD_MAX_LENGTH = 72

const emailSchema = z
    .string({ error: messages.required })
    .trim()
    .toLowerCase()
    .min(1, { error: messages.required })
    .pipe(z.email({ error: messages.emailInvalid }))

const nameSchema = z
    .string({ error: messages.required })
    .trim()
    .min(NAME_MIN_LENGTH, { error: messages.nameTooShort })
    .max(NAME_MAX_LENGTH, { error: messages.nameTooLong })

// No login só verificamos se a senha foi preenchida, as regras de força valem apenas na criação
const loginPasswordSchema = z.string({ error: messages.required }).min(1, { error: messages.required })

export const passwordSchema = z
    .string({ error: messages.required })
    .min(PASSWORD_MIN_LENGTH, { error: messages.passwordTooShort })
    .max(PASSWORD_MAX_LENGTH, { error: messages.passwordTooLong })
    .regex(/[A-Z]/, { error: messages.passwordUppercase })
    .regex(/[a-z]/, { error: messages.passwordLowercase })
    .regex(/\d/, { error: messages.passwordNumber })

export const loginSchema = z.object({
    email: emailSchema,
    password: loginPasswordSchema,
})

export const registerSchema = z
    .object({
        name: nameSchema,
        email: emailSchema,
        password: passwordSchema,
        confirmPassword: z.string({ error: messages.required }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        error: messages.passwordMismatch,
        path: ["confirmPassword"],
    })

export const forgotPasswordSchema = z.object({
    email: emailSchema,
})

// O token chega no link enviado por e-mail, aqui só garantimos que ele veio preenchido
export const resetPasswordSchema = z
    .object({
        token: z.string({ error: messages.required }).trim().min(1, { error: messages.required }),
        password: passwordSchema,
        confirmPassword: z.string({ error: messages.required }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        error: messages.passwordMismatch,
        path: ["confirmPassword"],
    })

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
