import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";
import { appVersion } from "@/lib/facts";
import { href } from "@/lib/routes";
import { appUrl, GITHUB_URL } from "@/lib/site";
import { Board } from "./board";
import { GitHubIcon } from "./icons";
import { BoardMotion } from "./motion";

export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const c = await getTranslations({ locale, namespace: "common" });
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* Backdrop: a soft glow and a faint grid, both decoration. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="from-primary/15 absolute -top-48 left-1/2 h-[42rem] w-[72rem] -translate-x-1/2 rounded-full bg-radial to-transparent to-70% blur-2xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)] opacity-60" />
      </div>

      <Container className="pt-12 pb-12 text-center sm:pt-20 sm:pb-16">
        <Link
          href={href(locale, "changelog")}
          className="border-border bg-background/80 hover:border-primary/40 inline-flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm shadow-sm backdrop-blur transition-colors"
        >
          <span className="bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs font-semibold">
            {t("hero.badge", { version: appVersion })}
          </span>
          <span className="text-muted-foreground">{t("hero.badgeLink")}</span>
          <ArrowRight className="text-muted-foreground size-3.5" aria-hidden />
        </Link>
        <h1
          id="hero-title"
          className="text-display-1 mx-auto mt-6 max-w-4xl font-semibold tracking-tight text-balance"
        >
          {t("hero.title")}
        </h1>
        <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-lg text-pretty sm:text-xl">
          {t("hero.lead")}
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <LinkButton href={appUrl("/")} size="lg">
            {c("cta.liveDemo")} <ArrowRight aria-hidden />
          </LinkButton>
          <LinkButton href={href(locale, "demo")} size="lg" variant="outline">
            {c("cta.bookDemo")}
          </LinkButton>
          <LinkButton href={GITHUB_URL} size="lg" variant="ghost">
            <GitHubIcon /> {t("hero.github")}
          </LinkButton>
        </div>
        <p className="text-muted-foreground mt-4 text-sm">{t("hero.demoHint")}</p>
        <ul className="text-muted-foreground mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          {(["mit", "compose", "languages"] as const).map((k) => (
            <li key={k} className="flex items-center gap-1.5">
              <Check className="text-primary size-4" aria-hidden /> {t(`hero.points.${k}`)}
            </li>
          ))}
        </ul>
      </Container>

      <Container className="pb-16 sm:pb-24">
        <div className="relative">
          <div
            aria-hidden
            className="from-primary/25 absolute -inset-x-8 -top-8 -bottom-4 -z-10 rounded-[3rem] bg-gradient-to-b via-sky-400/10 to-transparent blur-2xl"
          />
          <BoardMotion>
            <Board locale={locale} />
          </BoardMotion>
          <p className="sr-only">{t("board.summary")}</p>
        </div>
      </Container>
    </section>
  );
}
