import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { PageHeader } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";

// One feature page: dispatch, mobile, ai or payments (SITE-01). Owned by the pages slice.
export type FeatureSlug = "dispatch" | "mobile" | "ai" | "payments";
const PAGE = {
  dispatch: "featuresDispatch",
  mobile: "featuresMobile",
  ai: "featuresAi",
  payments: "featuresPayments",
} as const;

export default async function FeatureView({ locale, feature }: { locale: Locale; feature: FeatureSlug }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `features.${feature}` });
  return (
    <PageHeader
      breadcrumbs={<Breadcrumbs locale={locale} page={PAGE[feature]} />}
      title={t("meta.title")}
      lead={t("meta.description")}
    />
  );
}
