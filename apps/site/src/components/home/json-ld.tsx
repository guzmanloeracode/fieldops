import { JsonLd } from "@/components/seo/json-ld";
import type { Locale } from "@/i18n/locales";
import { appVersion } from "@/lib/facts";
import { absoluteUrl, routeMeta } from "@/lib/seo";
import { APP_URL, GITHUB_URL, SITE_URL } from "@/lib/site";

// Structured data for Home (SITE-04): who publishes the site, the site itself and the product. No ratings or
// reviews (honesty rule).
export function HomeJsonLd({ locale }: { locale: Locale }) {
  const meta = routeMeta(locale, "home");
  const org = `${SITE_URL}/#organization`;
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": org,
            name: "FieldOps",
            url: absoluteUrl("/"),
            logo: absoluteUrl("/icon.svg"),
            sameAs: [GITHUB_URL],
          },
          {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            name: "FieldOps",
            url: absoluteUrl("/"),
            inLanguage: ["en", "id"],
            publisher: { "@id": org },
          },
          {
            "@type": "SoftwareApplication",
            name: "FieldOps",
            description: meta.description,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            url: APP_URL,
            softwareVersion: appVersion,
            license: "https://opensource.org/licenses/MIT",
            inLanguage: ["en", "id"],
            publisher: { "@id": org },
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
        ],
      }}
    />
  );
}
