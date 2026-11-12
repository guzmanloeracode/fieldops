import { insertSiteInquiry } from "@fieldops/db";
import { parseSiteInquiry, type SiteFormKind, type SiteLocale } from "@fieldops/shared";
import { env } from "@/env";
import { db } from "@/server/db";
import { logger } from "@/server/logger";
import { metaFromHeaders } from "@/server/request-meta";
import { checkLimits, formReplyPage, visitorKey } from "@/server/site";

// The FieldOps Site's contact and Book a demo form (SITE-06, ADR 025), reached through the site's nginx as
// /api/contact. JSON from the enhanced form answers with JSON; a plain form post (JavaScript off) gets a small HTML
// page. A filled honeypot gets the same "sent" answer as a person, but nothing is stored.
export const dynamic = "force-dynamic";

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { "cache-control": "no-store", ...headers } });

export async function POST(req: Request) {
  const type = req.headers.get("content-type") ?? "";
  const isForm = type.includes("application/x-www-form-urlencoded") || type.includes("multipart/form-data");
  let raw: unknown;
  try {
    raw = isForm ? Object.fromEntries((await req.formData()).entries()) : await req.json();
  } catch {
    return json(400, { errors: { form: "invalid" } });
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    return json(400, { errors: { form: "invalid" } });

  const result = parseSiteInquiry(raw);
  const locale: SiteLocale = result.ok ? result.draft.locale : result.locale;
  const formKind: SiteFormKind = result.ok
    ? result.draft.kind === "demo"
      ? "demo"
      : "contact"
    : result.kind;
  const sent = () => (isForm ? formReplyPage({ kind: "sent" }, formKind, locale) : json(201, { ok: true }));

  if (!result.ok) {
    return isForm
      ? formReplyPage({ kind: "errors", errors: result.errors }, formKind, locale)
      : json(400, { errors: result.errors });
  }
  if (result.honeypot) {
    logger.info({ kind: result.draft.kind }, "site inquiry dropped (honeypot)");
    return sent();
  }
  // Only the enhanced form measures how long it was open; a no-JavaScript post has no timing to check.
  if (result.tooFast) return json(400, { errors: { form: "too_fast" } });

  const limit = await checkLimits(visitorKey(metaFromHeaders(req.headers).ip), [
    { name: "site-inquiry:hour", limit: env.SITE_INQUIRY_HOURLY_LIMIT, seconds: 3600 },
    { name: "site-inquiry:day", limit: env.SITE_INQUIRY_DAILY_LIMIT, seconds: 86_400 },
  ]);
  if (!limit.allowed) {
    return isForm
      ? formReplyPage({ kind: "rate_limited", retryAfter: limit.retryAfter }, formKind, locale)
      : json(429, { errors: { form: "rate_limited" } }, { "retry-after": String(limit.retryAfter) });
  }

  const { id } = await insertSiteInquiry(db, result.draft);
  // Never the message or the sender's address: the operator page and the operator's email have those.
  logger.info({ id, kind: result.draft.kind, locale }, "site inquiry received");
  return sent();
}
