import { getRequestConfig } from "next-intl/server";
import { defaultLocale, locales, type Locale } from "./locales";
import { messages } from "./messages";

// Pages call setRequestLocale(locale) at build time (static export, no middleware), so the locale always comes
// from the route group the page lives in: (en) or (id)/id.
export default getRequestConfig(async ({ requestLocale, locale: explicit }) => {
  const requested = explicit ?? (await requestLocale);
  const locale: Locale = locales.includes(requested as Locale) ? (requested as Locale) : defaultLocale;
  return { locale, messages: messages[locale], timeZone: "UTC" };
});
