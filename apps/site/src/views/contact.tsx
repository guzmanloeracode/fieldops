import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { PageHeader } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";

// Contact and Book a demo (SITE-01, SITE-06): the form posts to /api/contact. Owned by the backend slice.
export type ContactKind = "contact" | "demo";

export default async function ContactView({ locale, kind }: { locale: Locale; kind: ContactKind }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `contact.${kind}` });
  return (
    <PageHeader
      breadcrumbs={<Breadcrumbs locale={locale} page={kind} />}
      title={t("meta.title")}
      lead={t("meta.description")}
    />
  );
}
