import type { Metadata } from "next";
import { localePath, locales, ogLocale, type Locale } from "@/i18n/locales";
import { messages } from "@/i18n/messages";
import { routes, type RouteKey } from "./routes";
import { SITE_URL } from "./site";

// SEO helpers (SITE-04): canonical URLs, hreflang alternates (en, id, x-default), Open Graph and Twitter cards with
// a generated image per page (src/app/og), all from the route list and each page's `meta` messages.

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

/** Reads a dotted namespace ("features.dispatch") from the message tree of a language. */
export function lookup(locale: Locale, ns: string): Record<string, unknown> {
  let node: unknown = messages[locale];
  for (const part of ns.split(".")) node = (node as Record<string, unknown> | undefined)?.[part];
  if (!node || typeof node !== "object") throw new Error(`No messages at ${locale}:${ns}`);
  return node as Record<string, unknown>;
}

export interface PageMeta {
  title: string;
  description: string;
}

export function routeMeta(locale: Locale, key: RouteKey): PageMeta {
  const meta = lookup(locale, routes[key].ns).meta as Partial<PageMeta> | undefined;
  if (!meta?.title || !meta.description)
    throw new Error(`Missing meta.title or meta.description at ${routes[key].ns}`);
  return { title: meta.title, description: meta.description };
}

/** The generated Open Graph image of a page ("pricing") or an article ("post-<slug>"). */
export function ogImagePath(locale: Locale, id: string): string {
  return `/og/${locale}-${id}.png`;
}

export interface PageMetadataInput extends PageMeta {
  locale: Locale;
  /** The page's path without the language prefix, e.g. "/pricing". */
  path: string;
  image: string;
  type?: "website" | "article";
  publishedTime?: string;
}

export function pageMetadata(input: PageMetadataInput): Metadata {
  const { locale, path, title, description, image, type = "website", publishedTime } = input;
  const canonical = absoluteUrl(localePath(locale, path));
  const languages = Object.fromEntries(locales.map((l) => [l, absoluteUrl(localePath(l, path))]));
  return {
    // The home page's title stands alone; every other title gets " · FieldOps" from the layout's template.
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical, languages: { ...languages, "x-default": languages.en! } },
    openGraph: {
      type,
      url: canonical,
      siteName: "FieldOps",
      locale: ogLocale[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** Metadata for a page in the route list. */
export function routeMetadata(locale: Locale, key: RouteKey): Metadata {
  return pageMetadata({
    locale,
    path: routes[key].path,
    ...routeMeta(locale, key),
    image: ogImagePath(locale, key),
  });
}
