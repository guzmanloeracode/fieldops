import { getTranslations } from "next-intl/server";
import { Section, SectionHeading } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";
import { adrCount, e2eTests, releaseCount } from "@/lib/facts";
import { CountersMotion } from "./motion";

// Proof (honesty rule, PRD §12): only real counts, read from the repository at build time (scripts/facts.mjs).
export async function Proof({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.proof" });
  const stats = [
    { value: releaseCount, label: t("releases") },
    { value: adrCount, label: t("adrs") },
    { value: e2eTests, label: t("e2e") },
    { value: 2, label: t("languages") },
  ];
  return (
    <Section labelledBy="proof-title" className="border-border/60 bg-muted/40 border-y">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div className="space-y-5">
          <SectionHeading id="proof-title" eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
          <p className="text-muted-foreground text-sm">{t("source")}</p>
        </div>
        <CountersMotion>
          <dl className="grid grid-cols-2 gap-4 sm:gap-6">
            {stats.map((s) => (
              <div
                key={s.label}
                className="border-border bg-card flex flex-col-reverse justify-end gap-2 rounded-2xl border p-5 sm:p-7"
              >
                <dt className="text-muted-foreground text-sm sm:text-base">{s.label}</dt>
                <dd className="text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                  <span aria-hidden data-count={s.value}>
                    {s.value}
                  </span>
                  <span className="sr-only">{s.value}</span>
                </dd>
              </div>
            ))}
          </dl>
        </CountersMotion>
      </div>
    </Section>
  );
}
