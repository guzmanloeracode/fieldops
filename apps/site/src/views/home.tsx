import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";

// Home (SITE-01, SITE-02): hero with the animated dispatch board, the job lifecycle story, proof and calls to action. Owned by the home slice.
export default async function HomeView({ locale }: { locale: Locale }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "home" });
  return <PageHeader title={t("meta.title")} lead={t("meta.description")} />;
}
