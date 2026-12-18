import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";
import { href } from "@/lib/routes";
import { appUrl } from "@/lib/site";

// Buttons on the primary-colored band: the shared variants assume a page background, so these set their own colors.
const BUTTON =
  "inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 text-base font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground [&_svg]:size-4";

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
          <p className="mx-auto mt-4 max-w-2xl text-lg">{t("lead")}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a
              href={appUrl("/")}
              className={`${BUTTON} bg-background text-foreground hover:bg-background/90 shadow-sm`}
            >
              {c("cta.liveDemo")} <ArrowRight aria-hidden />
            </a>
            <Link
              href={href(locale, "demo")}
              className={`${BUTTON} border-primary-foreground/60 hover:bg-primary-foreground/10 border`}
            >
              {c("cta.bookDemo")}
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
