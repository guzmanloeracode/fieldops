import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { PageHeader } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";

// One use case: HVAC, cleaning or property maintenance, a labeled sample scenario (SITE-01). Owned by the pages slice.
export type UseCaseSlug = "hvac" | "cleaning" | "property";
const PAGE = { hvac: "useCasesHvac", cleaning: "useCasesCleaning", property: "useCasesProperty" } as const;

export default async function UseCaseView({ locale, useCase }: { locale: Locale; useCase: UseCaseSlug }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `useCases.${useCase}` });
  return (
    <PageHeader
      breadcrumbs={<Breadcrumbs locale={locale} page={PAGE[useCase]} />}
      title={t("meta.title")}
      lead={t("meta.description")}
    />
  );
}
