import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/locales";
import { href, trail, type RouteKey } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

/** Visible breadcrumbs plus their JSON-LD BreadcrumbList (SITE-04). `current` overrides the last label. */
export async function Breadcrumbs({
  locale,
  page,
  current,
}: {
  locale: Locale;
  page: RouteKey;
  current?: { label: string; path: string };
}) {
  const t = await getTranslations({ locale, namespace: "common" });
  const items = [
    { label: t("routes.home"), href: href(locale, "home") },
    ...trail(page).map((key) => ({ label: t(`routes.${key}`), href: href(locale, key) })),
    ...(current ? [{ label: current.label, href: current.path }] : []),
  ];
  return (
    <>
      <nav aria-label={t("breadcrumb.label")}>
        <ol className="text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm">
          {items.map((item, i) => (
            <li key={item.href} className="flex items-center gap-1.5">
              {i > 0 ? <span aria-hidden>/</span> : null}
              {i === items.length - 1 ? (
                <span aria-current="page" className="text-foreground">
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className="hover:text-foreground">
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.label,
            item: absoluteUrl(item.href),
          })),
        }}
      />
    </>
  );
}
