import { ArrowRight, Building2, Snowflake, SprayCan } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Section, SectionHeading } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";
import { href, type RouteKey } from "@/lib/routes";

const CASES: { key: string; route: RouteKey; icon: typeof Snowflake }[] = [
  { key: "hvac", route: "useCasesHvac", icon: Snowflake },
  { key: "cleaning", route: "useCasesCleaning", icon: SprayCan },
  { key: "property", route: "useCasesProperty", icon: Building2 },
];

export async function UseCases({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.useCases" });
  return (
    <Section id="use-cases" labelledBy="use-cases-title">
      <SectionHeading id="use-cases-title" eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {CASES.map(({ key, route, icon: Icon }) => (
          <li
            key={key}
            className="group border-border from-accent/60 to-card hover:border-primary/40 relative overflow-hidden rounded-2xl border bg-gradient-to-br p-7 transition-colors"
          >
            <Icon className="text-primary size-7" aria-hidden />
            <h3 className="mt-6 text-xl font-semibold">
              <Link
                href={href(locale, route)}
                className="after:absolute after:inset-0 focus-visible:outline-none"
              >
                {t(`cards.${key}.title`)}
              </Link>
            </h3>
            <p className="text-muted-foreground mt-2 text-pretty">{t(`cards.${key}.body`)}</p>
            <span
              className="text-primary mt-6 inline-flex items-center gap-1 text-sm font-medium"
              aria-hidden
            >
              {t("read")} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="ring-ring pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-inset opacity-0 group-has-[:focus-visible]:opacity-100" />
          </li>
        ))}
      </ul>
    </Section>
  );
}
