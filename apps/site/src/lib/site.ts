// Addresses the site links to. NEXT_PUBLIC_* build args arrive as "" when unset, hence `||`.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://getfieldops.tinggalpake.com";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://fieldops.tinggalpake.com";
export const GITHUB_URL = "https://github.com/guzmanloeracode/fieldops";
export const RELAY_URL = "https://relay.tinggalpake.com";
export const RELAY_GITHUB_URL = "https://github.com/guzmanloeracode/relay";
export const API_DOCS_URL = `${APP_URL}/docs/api`;
export const SITE_VERSION = process.env.NEXT_PUBLIC_SITE_VERSION || "dev";
export const SITE_COMMIT = process.env.NEXT_PUBLIC_SITE_COMMIT || "local";

/** The planned price of FieldOps Cloud Pro, shown as "coming soon" on Pricing (owner's decision, 12 Nov 2026). */
export const PLANNED_PRO_PRICE_USD = 19;

/** A link into the live app, such as appUrl("/sign-in"). */
export function appUrl(path = "/"): string {
  return new URL(path, APP_URL).toString();
}
