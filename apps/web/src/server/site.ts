import "server-only";
import { createHash } from "node:crypto";
import { allowSiteRequest } from "@fieldops/db";
import type { SiteFieldError, SiteFormKind, SiteInquiryField, SiteLocale } from "@fieldops/shared";
import { env } from "@/env";
import siteEn from "../../messages/en/site.json";
import siteId from "../../messages/id/site.json";
import { db } from "./db";

// FieldOps Site endpoints (SITE-06, SITE-10, ADR 025). The site's nginx forwards /api/contact and /api/hit here.

/**
 * A rate-limit key for a visitor: their IP address hashed with the server's secret, so the rate_limit table never
 * holds an address and the hash can't be reversed with a lookup table.
 */
export function visitorKey(ip: string | null): string {
  return createHash("sha256")
    .update(`${env.BETTER_AUTH_SECRET}:site:${ip ?? "unknown"}`)
    .digest("hex")
    .slice(0, 32);
}

/** Checks each window in turn; the first one exceeded answers with its reset time. A limit of 0 is off. */
export async function checkLimits(
  key: string,
  windows: { name: string; limit: number; seconds: number }[],
  now = new Date(),
): Promise<{ allowed: true } | { allowed: false; retryAfter: number }> {
  for (const w of windows) {
    if (w.limit === 0) continue;
    const r = await allowSiteRequest(db, `${w.name}:${key}`, w.limit, w.seconds, now);
    if (!r.allowed) {
      return {
        allowed: false,
        retryAfter: Math.max(1, Math.ceil((r.resetAt.getTime() - now.getTime()) / 1000)),
      };
    }
  }
  return { allowed: true };
}

/** The site's address for a form, by kind and language: "/contact", "/id/demo". */
export function formPath(kind: SiteFormKind, locale: SiteLocale): string {
  return `${locale === "id" ? "/id" : ""}/${kind === "demo" ? "demo" : "contact"}`;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export type FormOutcome =
  | { kind: "sent" }
  | { kind: "errors"; errors: Partial<Record<SiteInquiryField, SiteFieldError>> }
  | { kind: "rate_limited"; retryAfter: number };

/**
 * The page a browser without JavaScript lands on after posting the form (the static site can't show a result
 * itself). A small self-contained document in the visitor's language, styled like the site.
 */
export async function formReplyPage(
  outcome: FormOutcome,
  formKind: SiteFormKind,
  locale: SiteLocale,
): Promise<Response> {
  // In the language the visitor read the form in, not the web app's (the request config follows the app's cookie).
  const copy = (locale === "id" ? siteId : siteEn).reply;
  const t = (key: string): string => {
    const value = key.split(".").reduce<unknown>((node, k) => (node as Record<string, unknown>)?.[k], copy);
    return typeof value === "string" ? value : key;
  };
  const back = formPath(formKind, locale);
  let title: string;
  let body: string;
  let status = 200;
  const headers: Record<string, string> = {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store",
  };
  if (outcome.kind === "sent") {
    title = formKind === "demo" ? t("sentDemoTitle") : t("sentTitle");
    body = `<p>${escapeHtml(t("sentBody"))}</p>`;
  } else if (outcome.kind === "rate_limited") {
    status = 429;
    headers["retry-after"] = String(outcome.retryAfter);
    title = t("errorTitle");
    body = `<p>${escapeHtml(t("rateLimited"))}</p>`;
  } else {
    status = 400;
    title = t("errorTitle");
    const items = Object.entries(outcome.errors).map(
      ([field, code]) =>
        `<li><strong>${escapeHtml(t(`fields.${field as SiteInquiryField}`))}</strong> ${escapeHtml(t(`errors.${code}`))}</li>`,
    );
    body = `<p>${escapeHtml(t("errorBody"))}</p><ul>${items.join("")}</ul>`;
  }
  const html = `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${escapeHtml(title)} · FieldOps</title>
<style>
:root{color-scheme:light dark;--bg:#fbfcfe;--fg:#141a2b;--muted:#5b6478;--card:#fff;--border:#e3e8ef;--primary:#1b6aa6}
@media (prefers-color-scheme:dark){:root{--bg:#0f1420;--fg:#eef1f6;--muted:#a3abbb;--card:#171e2c;--border:#2a3242;--primary:#7cc4f2}}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:34rem;margin:12vh auto;padding:2rem;background:var(--card);border:1px solid var(--border);border-radius:14px}
h1{font-size:1.5rem;line-height:1.25;margin:0 0 1rem}p,li{color:var(--muted)}li strong{color:var(--fg)}
a{color:var(--primary);font-weight:600}nav{display:flex;flex-wrap:wrap;gap:1rem;margin-top:1.5rem}
</style></head>
<body><main><h1>${escapeHtml(title)}</h1>${body}
<nav><a href="${back}">${escapeHtml(t("back"))}</a><a href="${locale === "id" ? "/id" : "/"}">${escapeHtml(t("home"))}</a></nav>
</main></body></html>`;
  return new Response(html, { status, headers });
}
