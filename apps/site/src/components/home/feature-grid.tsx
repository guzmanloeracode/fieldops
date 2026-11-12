import { ArrowRight, CalendarClock, Check, CreditCard, Smartphone, Sparkles } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Section, SectionHeading } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";
import { href, type RouteKey } from "@/lib/routes";

const CARDS: { key: string; route: RouteKey; icon: typeof CalendarClock; tone: string }[] = [
  {
    key: "dispatch",
    route: "featuresDispatch",
    icon: CalendarClock,
    tone: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  },
  {
    key: "mobile",
    route: "featuresMobile",
    icon: Smartphone,
    tone: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
  },
  {
    key: "ai",
    route: "featuresAi",
    icon: Sparkles,
    tone: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  },
  {
    key: "payments",
    route: "featuresPayments",
    icon: CreditCard,
    tone: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  },
];

const EXTRAS = ["sla", "portal", "plans", "audit", "api", "languages"] as const;

export async function FeatureGrid({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.features" });
  const c = await getTranslations({ locale, namespace: "common" });
  return (
    <Section id="features" labelledBy="features-title">
      <SectionHeading id="features-title" eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map(({ key, route, icon: Icon, tone }) => (
          <li
            key={key}
            className="group border-border bg-card hover:border-primary/40 relative flex flex-col rounded-2xl border p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className={`flex size-11 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="size-5" aria-hidden />
            </span>
            <h3 className="mt-5 text-lg font-semibold">
              <Link
                href={href(locale, route)}
                className="after:absolute after:inset-0 focus-visible:outline-none"
              >
                {t(`cards.${key}.title`)}
              </Link>
            </h3>
            <p className="text-muted-foreground mt-2 flex-1 text-pretty">{t(`cards.${key}.body`)}</p>
            <span
              className="text-primary mt-5 inline-flex items-center gap-1 text-sm font-medium"
              aria-hidden
            >
              {c("cta.learnMore")}{" "}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="ring-ring pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-offset-2 opacity-0 group-has-[:focus-visible]:opacity-100" />
          </li>
        ))}
      </ul>
      <div className="border-border mt-10 rounded-2xl border border-dashed p-6 sm:p-8">
        <h3 className="font-semibold">{t("more")}</h3>
        <ul className="text-muted-foreground mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {EXTRAS.map((k) => (
            <li key={k} className="flex items-start gap-2">
              <Check className="text-primary mt-0.5 size-4 shrink-0" aria-hidden /> {t(`extras.${k}`)}
            </li>
          ))}
        </ul>
        <Link
          href={href(locale, "features")}
          className="text-primary mt-6 inline-flex items-center gap-1 font-medium hover:underline"
        >
          {t("all")} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </Section>
  );
}
