import { setRequestLocale } from "next-intl/server";
import { HomeCta } from "@/components/home/cta-band";
import { FeatureGrid } from "@/components/home/feature-grid";
import { Hero } from "@/components/home/hero";
import { HomeJsonLd } from "@/components/home/json-ld";
import { Lifecycle } from "@/components/home/lifecycle";
import { OpenSource } from "@/components/home/open-source";
import { Proof } from "@/components/home/proof";
import { UseCases } from "@/components/home/use-cases";
import type { Locale } from "@/i18n/locales";

// Home (SITE-01, SITE-02): the hero with the animated dispatch board, the job lifecycle story, features, real
// counts from the repository, use cases, open source and self-hosting, and a closing call to action.
export default async function HomeView({ locale }: { locale: Locale }) {
  setRequestLocale(locale);
  return (
    <>
      <HomeJsonLd locale={locale} />
      <Hero locale={locale} />
      <Lifecycle locale={locale} />
      <FeatureGrid locale={locale} />
      <Proof locale={locale} />
      <UseCases locale={locale} />
      <OpenSource locale={locale} />
      <HomeCta locale={locale} />
    </>
  );
}
