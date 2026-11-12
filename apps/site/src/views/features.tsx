import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { PageHeader } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";

// Features hub (SITE-01). Owned by the pages slice.
export default async function FeaturesView({ locale }: { locale: Locale }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "features.hub" });
  return (
    <PageHeader
      breadcrumbs={<Breadcrumbs locale={locale} page="features" />}
      title={t("meta.title")}
      lead={t("meta.description")}
    />
  );
}
