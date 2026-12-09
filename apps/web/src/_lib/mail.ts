interface MailMessage {
    to: string
    subject: string
    text: string
}

// Ainda não há provedor de e-mail configurado, em desenvolvimento a mensagem aparece no terminal do servidor
async function sendMail({ to, subject, text }: MailMessage) {
    if (process.env.NODE_ENV !== "production") {
        console.info(`[mail] To: ${to}\n[mail] Subject: ${subject}\n[mail] ${text}`)
    }
}

interface LinkMail {
    to: string
    url: string
}

export function sendPasswordResetMail({ to, resetUrl }: { to: string; resetUrl: string }) {
    return sendMail({ to, subject: "Password reset", text: `Password reset link for ${to}: ${resetUrl}` })
}

export function sendEmailVerificationMail({ to, url }: LinkMail) {
    return sendMail({ to, subject: "Email verification", text: `Email verification link for ${to}: ${url}` })
}
