import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { PageHeader } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";

// Changelog (SITE-01), built from the repository's CHANGELOG.md. Owned by the blog slice.
export default async function ChangelogView({ locale }: { locale: Locale }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "changelog" });
  return (
    <PageHeader
      breadcrumbs={<Breadcrumbs locale={locale} page="changelog" />}
      title={t("meta.title")}
      lead={t("meta.description")}
    />
  );
}
