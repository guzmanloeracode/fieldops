import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";
import { href } from "@/lib/routes";
import { appUrl } from "@/lib/site";

export async function HomeCta({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.cta" });
  const c = await getTranslations({ locale, namespace: "common" });
  return (
    <section aria-labelledby="home-cta-title" className="pb-20 sm:pb-28">
      <Container>
        <div className="bg-primary text-primary-foreground relative isolate overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-12 sm:py-20">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.18),transparent_45%),radial-gradient(circle_at_90%_100%,rgba(255,255,255,0.12),transparent_40%)]"
          />
          <h2
            id="home-cta-title"
            className="text-display-2 mx-auto max-w-3xl font-semibold tracking-tight text-balance"
          >
            {t("title")}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg opacity-90">{t("lead")}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <LinkButton
              href={appUrl("/")}
              size="lg"
              className="bg-background text-foreground hover:bg-background/90"
            >
              {c("cta.liveDemo")} <ArrowRight aria-hidden />
            </LinkButton>
            <LinkButton
              href={href(locale, "demo")}
              size="lg"
              variant="ghost"
              className="border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground border"
            >
              {c("cta.bookDemo")}
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
