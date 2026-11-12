import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { PageHeader } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";

// Use cases hub (SITE-01). Owned by the pages slice.
export default async function UseCasesView({ locale }: { locale: Locale }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "useCases.hub" });
  return (
    <PageHeader
      breadcrumbs={<Breadcrumbs locale={locale} page="useCases" />}
      title={t("meta.title")}
      lead={t("meta.description")}
    />
  );
}
