interface PasswordResetMail {
    to: string
    resetUrl: string
}

// Ainda não há provedor de e-mail configurado, em desenvolvimento o link aparece no terminal do servidor
export async function sendPasswordResetMail({ to, resetUrl }: PasswordResetMail) {
    if (process.env.NODE_ENV !== "production") {
        console.info(`[mail] Password reset link for ${to}: ${resetUrl}`)
    }
}
