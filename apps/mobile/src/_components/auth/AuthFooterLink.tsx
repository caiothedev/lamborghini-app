import { Link, type Href } from "expo-router"
import { StyleSheet, Text } from "react-native"
import { colors } from "@/_constants/theme"

interface AuthFooterLinkProps {
    question?: string
    label: string
    href: Href
}

// Pergunta com link para alternar entre login e cadastro
export default function AuthFooterLink({ question, label, href }: AuthFooterLinkProps) {
    return (
        <>
            {question ? <Text style={styles.question}>{question}</Text> : null}
            <Link href={href} replace accessibilityRole="link" style={styles.link}>
                {label}
            </Link>
        </>
    )
}

const styles = StyleSheet.create({
    question: {
        color: colors.whiteText,
        opacity: 0.7,
        fontSize: 14,
    },
    link: {
        color: colors.gold,
        fontSize: 14,
        fontWeight: "600",
        paddingVertical: 8,
    },
})
