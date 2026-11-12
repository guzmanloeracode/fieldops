import { recordSitePageview } from "@fieldops/db";
import { isBotUserAgent, normalizeSitePath, referrerHost, siteHitSchema } from "@fieldops/shared";
import { env } from "@/env";
import { db } from "@/server/db";
import { metaFromHeaders } from "@/server/request-meta";
import { checkLimits, visitorKey } from "@/server/site";

// Page views from the FieldOps Site's beacon (SITE-10, ADR 025), reached as /api/hit. Counts one view per page,
// day and referring host. Nothing about the visitor is stored: the IP address only feeds a hashed rate-limit key,
// and the user agent only decides whether it is a bot. Dropped views still get 204, so bots learn nothing.
export const dynamic = "force-dynamic";

const noContent = () => new Response(null, { status: 204, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  const text = await req.text();
  if (text.length > 4096) return new Response(null, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const parsed = siteHitSchema.safeParse(body);
  const path = parsed.success ? normalizeSitePath(parsed.data.p) : null;
  if (!parsed.success || !path) return new Response(null, { status: 400 });
  if (isBotUserAgent(req.headers.get("user-agent"))) return noContent();

  const limit = await checkLimits(visitorKey(metaFromHeaders(req.headers).ip), [
    { name: "site-hit:hour", limit: env.SITE_HIT_HOURLY_LIMIT, seconds: 3600 },
  ]);
  if (!limit.allowed) return noContent();

  const own = [
    req.headers.get("x-forwarded-host"),
    req.headers.get("host"),
    new URL(env.APP_URL).host,
  ].filter((h): h is string => Boolean(h));
  await recordSitePageview(db, { path, referrerHost: referrerHost(parsed.data.r, own) });
  return noContent();
}
