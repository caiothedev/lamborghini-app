import type { MetadataRoute } from "next"
import { locale, t } from "@/_lib/i18n"

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Lamborghini",
        short_name: "LAMBORGHINI",
        description: t("metadata.description"),
        id: "/",
        start_url: "/home",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#101010",
        theme_color: "#D8A016",
        lang: locale,
        dir: "ltr",
        categories: ["automotive", "sports", "luxury"],
        icons: [
            { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
            { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
    }
}
