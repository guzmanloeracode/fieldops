import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/locales";
import { href, type RouteKey } from "@/lib/routes";
import { API_DOCS_URL, GITHUB_URL, RELAY_GITHUB_URL, SITE_VERSION } from "@/lib/site";
import { Logo } from "./logo";

type FooterLink = { key: RouteKey } | { url: string; label: string };

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "common" });
  const columns: { title: string; links: FooterLink[] }[] = [
    {
      title: t("footer.product"),
      links: [
        { key: "features" },
        { key: "featuresDispatch" },
        { key: "featuresMobile" },
        { key: "featuresAi" },
        { key: "featuresPayments" },
        { key: "pricing" },
        { key: "changelog" },
      ],
    },
    {
      title: t("routes.useCases"),
      links: [{ key: "useCasesHvac" }, { key: "useCasesCleaning" }, { key: "useCasesProperty" }],
    },
    {
      title: t("footer.resources"),
      links: [
        { key: "blog" },
        { url: API_DOCS_URL, label: t("cta.apiDocs") },
        { url: GITHUB_URL, label: "GitHub" },
        { url: RELAY_GITHUB_URL, label: t("footer.relay") },
      ],
    },
    {
      title: t("footer.company"),
      links: [{ key: "contact" }, { key: "demo" }, { key: "privacy" }, { key: "terms" }],
    },
  ];
  return (
    <footer className="border-border/60 bg-muted/40 border-t">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div className="space-y-4">
          <Link href={href(locale, "home")} className="flex items-center gap-2 font-semibold">
            <Logo /> FieldOps
          </Link>
          <p className="text-muted-foreground max-w-xs text-sm">{t("tagline")}</p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="text-sm font-semibold">{col.title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map((l) =>
                "key" in l ? (
                  <li key={l.key}>
                    <Link href={href(locale, l.key)} className="text-muted-foreground hover:text-foreground">
                      {t(`routes.${l.key}`)}
                    </Link>
                  </li>
                ) : (
                  <li key={l.url}>
                    <a href={l.url} className="text-muted-foreground hover:text-foreground">
                      {l.label}
                    </a>
                  </li>
                ),
              )}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-border/60 border-t">
        <div className="text-muted-foreground mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>{t("footer.demoNote")}</p>
          <p>
            {t("footer.builtBy")} · {t("footer.license")} · {t("footer.version", { version: SITE_VERSION })}
          </p>
        </div>
      </div>
    </footer>
  );
}
