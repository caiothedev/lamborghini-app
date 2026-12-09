import Button from "@/_components/ui/Button"
import { logout } from "@/_lib/auth/actions"
import { t } from "@/_lib/i18n"

export default function LogoutButton() {
    return (
        <form action={logout}>
            <Button type="submit" variant="outline">
                {t("auth.logout")}
            </Button>
        </form>
    )
}
