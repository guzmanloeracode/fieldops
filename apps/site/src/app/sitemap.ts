import type { MetadataRoute } from "next";
import { localePath, locales } from "@/i18n/locales";
import { posts } from "@/lib/blog";
import { routeKeys, routes } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";

// sitemap.xml (SITE-04): every page in both languages, each entry listing its hreflang alternates.
export const dynamic = "force-static";

function entry(path: string, lastModified?: string): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(locales.map((l) => [l, absoluteUrl(localePath(l, path))]));
  return locales.map((locale) => ({
    url: absoluteUrl(localePath(locale, path)),
    ...(lastModified ? { lastModified } : {}),
    alternates: { languages },
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...routeKeys.flatMap((key) => entry(routes[key].path)),
    ...posts.flatMap((p) => entry(`/blog/${p.slug}`, p.date)),
  ];
}
