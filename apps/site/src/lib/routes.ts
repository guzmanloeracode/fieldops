import type { Locale } from "@/i18n/locales";
import { localePath } from "@/i18n/locales";

// Every static page of the site in one place: navigation, the sitemap, hreflang alternates, Open Graph images and
// breadcrumbs all read this list. `ns` is the message namespace whose `meta.title` and `meta.description` describe
// the page; `parent` builds the breadcrumb trail (JSON-LD BreadcrumbList).
interface RouteDef {
  path: string;
  ns: string;
  parent?: string;
}

export const routes = {
  home: { path: "/", ns: "home" },
  features: { path: "/features", ns: "features.hub" },
  featuresDispatch: { path: "/features/dispatch", ns: "features.dispatch", parent: "features" },
  featuresMobile: { path: "/features/mobile", ns: "features.mobile", parent: "features" },
  featuresAi: { path: "/features/ai", ns: "features.ai", parent: "features" },
  featuresPayments: { path: "/features/payments", ns: "features.payments", parent: "features" },
  pricing: { path: "/pricing", ns: "pricing" },
  useCases: { path: "/use-cases", ns: "useCases.hub" },
  useCasesHvac: { path: "/use-cases/hvac", ns: "useCases.hvac", parent: "useCases" },
  useCasesCleaning: { path: "/use-cases/cleaning", ns: "useCases.cleaning", parent: "useCases" },
  useCasesProperty: { path: "/use-cases/property-maintenance", ns: "useCases.property", parent: "useCases" },
  changelog: { path: "/changelog", ns: "changelog" },
  blog: { path: "/blog", ns: "blog.index" },
  contact: { path: "/contact", ns: "contact.contact" },
  demo: { path: "/demo", ns: "contact.demo" },
  privacy: { path: "/legal/privacy", ns: "legal.privacy" },
  terms: { path: "/legal/terms", ns: "legal.terms" },
} as const satisfies Record<string, RouteDef>;

export type RouteKey = keyof typeof routes;
export const routeKeys = Object.keys(routes) as RouteKey[];

/** The localized path of a page: href("id", "pricing") → "/id/pricing". */
export function href(locale: Locale, key: RouteKey): string {
  return localePath(locale, routes[key].path);
}

/** The breadcrumb trail from the home page down to `key`, home excluded. */
export function trail(key: RouteKey): RouteKey[] {
  const chain: RouteKey[] = [];
  let at: RouteKey | undefined = key;
  while (at && at !== "home") {
    chain.unshift(at);
    at = (routes[at] as RouteDef).parent as RouteKey | undefined;
  }
  return chain;
}
