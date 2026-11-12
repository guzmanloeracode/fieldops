import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { PageHeader } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";

// Legal pages, clearly marked as samples (SITE-01). Owned by the pages slice.
export type LegalDoc = "privacy" | "terms";

export default async function LegalView({ locale, doc }: { locale: Locale; doc: LegalDoc }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `legal.${doc}` });
  return (
    <PageHeader
      breadcrumbs={<Breadcrumbs locale={locale} page={doc} />}
      title={t("meta.title")}
      lead={t("meta.description")}
    />
  );
}
