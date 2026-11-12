import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { PageHeader } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";

// Pricing (SITE-01): self-hosted, cloud preview and Cloud Pro (coming soon). Owned by the pages slice.
export default async function PricingView({ locale }: { locale: Locale }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pricing" });
  return (
    <PageHeader
      breadcrumbs={<Breadcrumbs locale={locale} page="pricing" />}
      title={t("meta.title")}
      lead={t("meta.description")}
    />
  );
}
