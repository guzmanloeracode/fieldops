// The site's two languages (SITE-05). English lives at the root, Bahasa Indonesia under /id, with the same slugs.
export const locales = ["en", "id"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** "/pricing" in English, "/id/pricing" in Indonesian; "/" and "/id" for home. */
export function localePath(locale: Locale, path: string): string {
  const clean = path === "/" ? "" : path;
  if (locale === "en") return clean || "/";
  return `/id${clean}`;
}

/** The path without its language prefix: "/id/pricing" → "/pricing". */
export function stripLocale(pathname: string): { locale: Locale; path: string } {
  if (pathname === "/id" || pathname.startsWith("/id/"))
    return { locale: "id", path: pathname.slice(3) || "/" };
  return { locale: "en", path: pathname || "/" };
}

/** Open Graph locale codes. */
export const ogLocale: Record<Locale, string> = { en: "en_US", id: "id_ID" };
