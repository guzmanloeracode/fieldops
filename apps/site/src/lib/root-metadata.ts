import type { Metadata, Viewport } from "next";
import type { Locale } from "@/i18n/locales";
import { SITE_URL } from "./site";

export function rootMetadata(locale: Locale): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: "FieldOps", template: "%s · FieldOps" },
    applicationName: "FieldOps",
    authors: [{ name: "Ahmad Izzat Maulana" }],
    formatDetection: { telephone: false, email: false, address: false },
    other: { "content-language": locale },
  };
}

export const rootViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfcfe" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1420" },
  ],
  colorScheme: "light dark",
};
