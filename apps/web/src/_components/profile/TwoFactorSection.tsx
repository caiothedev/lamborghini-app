import Image from "next/image"
import QRCode from "qrcode"
import Button from "@/_components/ui/Button"
import { abortTwoFactorSetup, beginTwoFactorSetup } from "@/_lib/auth/account-actions"
import { countRemainingRecoveryCodes, getPendingTwoFactorSetup } from "@/_lib/auth/two-factor"
import { t } from "@/_lib/i18n"
import TwoFactorDisableForm from "./TwoFactorDisableForm"
import TwoFactorSetupForm from "./TwoFactorSetupForm"

interface TwoFactorSectionProps {
    userId: string
    isEnabled: boolean
}

// Agrupa a chave em blocos de 4 caracteres para facilitar a digitação manual
function formatSecret(secret: string) {
    return secret.match(/.{1,4}/g)?.join(" ") ?? secret
}

export default async function TwoFactorSection({ userId, isEnabled }: TwoFactorSectionProps) {
    if (isEnabled) {
        const remaining = await countRemainingRecoveryCodes(userId)
        return (
            <div className="flex flex-col gap-6">
                <p className="text-sm text-white-text/70">{t("twoFactor.recoveryRemaining", { count: remaining })}</p>
                <TwoFactorDisableForm />
            </div>
        )
    }

    const pending = await getPendingTwoFactorSetup(userId)

    if (!pending) {
        return (
            <form action={beginTwoFactorSetup}>
                <Button type="submit" className="w-full sm:w-fit">
                    {t("twoFactor.enable")}
                </Button>
            </form>
        )
    }

    const qrCode = await QRCode.toDataURL(pending.uri, { margin: 1, width: 240 })

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold uppercase tracking-widest">{t("twoFactor.setupTitle")}</h3>
                <p className="text-sm text-white-text/70">{t("twoFactor.setupDescription")}</p>
            </div>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <Image
                    src={qrCode}
                    alt={t("twoFactor.qrAlt")}
                    width={240}
                    height={240}
                    unoptimized
                    className="bg-white-background"
                />
                <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold uppercase tracking-widest text-white-text/70">
                        {t("twoFactor.secretLabel")}
                    </span>
                    <code
                        data-testid="two-factor-secret"
                        data-secret={pending.secret}
                        className="break-all font-mono text-base"
                    >
                        {formatSecret(pending.secret)}
                    </code>
                </div>
            </div>
            <TwoFactorSetupForm />
            <form action={abortTwoFactorSetup}>
                <Button type="submit" variant="outline" className="w-full sm:w-fit">
                    {t("twoFactor.cancelSetup")}
                </Button>
            </form>
        </div>
    )
}
