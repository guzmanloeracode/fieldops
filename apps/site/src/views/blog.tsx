import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { PageHeader } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";

// Blog index (SITE-01). Owned by the blog slice.
export default async function BlogIndexView({ locale }: { locale: Locale }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "blog.index" });
  return (
    <PageHeader
      breadcrumbs={<Breadcrumbs locale={locale} page="blog" />}
      title={t("meta.title")}
      lead={t("meta.description")}
    />
  );
}
