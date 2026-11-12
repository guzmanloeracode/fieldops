import type { ReactNode } from "react";
import { setRequestLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/locales";
import { mono, sans } from "@/lib/fonts";
import { Beacon } from "./beacon";
import { Footer } from "./footer";
import { Header } from "./header";
import "@/app/globals.css";

// Runs before paint so the page never flashes the wrong theme: a saved choice wins, then the system setting.
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme"),d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches,e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}catch(_){}`;

/** The html document of every page; each language's root layout renders it with its locale. */
export async function SiteDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "common" });
  return (
    <html lang={locale} className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="bg-background text-foreground flex min-h-dvh flex-col font-sans antialiased">
        <a
          href="#main"
          className="bg-primary text-primary-foreground sr-only z-50 rounded-md px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t("skip")}
        </a>
        <Header locale={locale} />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer locale={locale} />
        <Beacon />
      </body>
    </html>
  );
}
