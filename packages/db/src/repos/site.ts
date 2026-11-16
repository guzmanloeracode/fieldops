import type { SiteInquiryDraft, SiteInquiryKind, SiteInquiryStatus } from "@fieldops/shared";
import { and, desc, eq, gte, inArray, isNull, lt, sql } from "drizzle-orm";
import type { Executor } from "../client";
import { siteInquiry, sitePageviewDaily } from "../schema";
import { hitRateWindow } from "./api-keys";

// FieldOps Site (ADR 025): contact and demo messages (SITE-06) and page-view counts (SITE-10). These tables have no
// organization; the web role reaches them directly, the operator page reads them, the worker notifies and trims.

export type SiteInquiryRow = typeof siteInquiry.$inferSelect;

export async function insertSiteInquiry(db: Executor, draft: SiteInquiryDraft): Promise<{ id: string }> {
  const [row] = await db
    .insert(siteInquiry)
    .values({
      kind: draft.kind,
      name: draft.name,
      email: draft.email,
      company: draft.company,
      teamSize: draft.teamSize,
      topic: draft.topic,
      message: draft.message,
      locale: draft.locale,
    })
    .returning({ id: siteInquiry.id });
  return { id: row!.id };
}

export async function listSiteInquiries(
  db: Executor,
  filter: { status?: SiteInquiryStatus | null; kind?: SiteInquiryKind | null; limit?: number } = {},
): Promise<SiteInquiryRow[]> {
  const where = [
    filter.status ? eq(siteInquiry.status, filter.status) : undefined,
    filter.kind ? eq(siteInquiry.kind, filter.kind) : undefined,
  ].filter(Boolean);
  return db
    .select()
    .from(siteInquiry)
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(siteInquiry.createdAt))
    .limit(filter.limit ?? 200);
}

/** How many inquiries there are per status, for the operator page's filters. */
export async function countSiteInquiries(db: Executor): Promise<Record<SiteInquiryStatus, number>> {
  const rows = await db
    .select({ status: siteInquiry.status, n: sql<number>`count(*)::int` })
    .from(siteInquiry)
    .groupBy(siteInquiry.status);
  const out: Record<SiteInquiryStatus, number> = { new: 0, handled: 0, spam: 0 };
  for (const r of rows) out[r.status as SiteInquiryStatus] = Number(r.n);
  return out;
}

export async function setSiteInquiryStatus(
  db: Executor,
  id: string,
  status: SiteInquiryStatus,
  now = new Date(),
): Promise<boolean> {
  const rows = await db
    .update(siteInquiry)
    .set({ status, handledAt: status === "new" ? null : now })
    .where(eq(siteInquiry.id, id))
    .returning({ id: siteInquiry.id });
  return rows.length > 0;
}

export async function deleteSiteInquiry(db: Executor, id: string): Promise<boolean> {
  const rows = await db.delete(siteInquiry).where(eq(siteInquiry.id, id)).returning({ id: siteInquiry.id });
  return rows.length > 0;
}

/** New inquiries the operator hasn't been emailed about, from the last 7 days (older ones stay on the page only). */
export async function unnotifiedSiteInquiries(
  db: Executor,
  now = new Date(),
  limit = 20,
): Promise<SiteInquiryRow[]> {
  return db
    .select()
    .from(siteInquiry)
    .where(
      and(
        isNull(siteInquiry.notifiedAt),
        eq(siteInquiry.status, "new"),
        gte(siteInquiry.createdAt, new Date(now.getTime() - 7 * 86_400_000)),
      ),
    )
    .orderBy(siteInquiry.createdAt)
    .limit(limit);
}

export async function markSiteInquiriesNotified(
  db: Executor,
  ids: string[],
  now = new Date(),
): Promise<void> {
  if (ids.length === 0) return;
  await db.update(siteInquiry).set({ notifiedAt: now }).where(inArray(siteInquiry.id, ids));
}

/** Counts one page view for today (UTC). */
export async function recordSitePageview(
  db: Executor,
  view: { path: string; referrerHost: string },
  now = new Date(),
): Promise<void> {
  await db
    .insert(sitePageviewDaily)
    .values({
      day: now.toISOString().slice(0, 10),
      path: view.path,
      referrerHost: view.referrerHost,
      views: 1,
    })
    .onConflictDoUpdate({
      target: [sitePageviewDaily.day, sitePageviewDaily.path, sitePageviewDaily.referrerHost],
      set: { views: sql`${sitePageviewDaily.views} + 1` },
    });
}

export interface SitePageviewStats {
  total: number;
  /** Every day of the period, oldest first, including days without views. */
  days: { day: string; views: number }[];
  pages: { path: string; views: number }[];
  referrers: { host: string; views: number }[];
}

/** Page views of the last `days` days (today included), for the operator page. */
export async function sitePageviewStats(
  db: Executor,
  days = 30,
  now = new Date(),
): Promise<SitePageviewStats> {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const since = new Date(today - (days - 1) * 86_400_000).toISOString().slice(0, 10);
  const inPeriod = gte(sitePageviewDaily.day, since);
  const views = sql<number>`sum(${sitePageviewDaily.views})::int`;
  const [perDay, pages, referrers] = await Promise.all([
    db
      .select({ day: sitePageviewDaily.day, views })
      .from(sitePageviewDaily)
      .where(inPeriod)
      .groupBy(sitePageviewDaily.day),
    db
      .select({ path: sitePageviewDaily.path, views })
      .from(sitePageviewDaily)
      .where(inPeriod)
      .groupBy(sitePageviewDaily.path)
      .orderBy(desc(views), sitePageviewDaily.path)
      .limit(15),
    db
      .select({ host: sitePageviewDaily.referrerHost, views })
      .from(sitePageviewDaily)
      .where(and(inPeriod, sql`${sitePageviewDaily.referrerHost} <> ''`))
      .groupBy(sitePageviewDaily.referrerHost)
      .orderBy(desc(views), sitePageviewDaily.referrerHost)
      .limit(10),
  ]);
  const byDay = new Map(perDay.map((r) => [r.day, Number(r.views)]));
  const series = Array.from({ length: days }, (_, i) => {
    const day = new Date(today - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10);
    return { day, views: byDay.get(day) ?? 0 };
  });
  return {
    total: series.reduce((n, d) => n + d.views, 0),
    days: series,
    pages: pages.map((r) => ({ path: r.path, views: Number(r.views) })),
    referrers: referrers.map((r) => ({ host: r.host, views: Number(r.views) })),
  };
}

/** Retention (ADR 025): inquiries are kept 12 months, page views 13 months. */
export async function purgeSiteData(
  db: Executor,
  now = new Date(),
): Promise<{ inquiries: number; pageviews: number }> {
  const yearAgo = new Date(now);
  yearAgo.setUTCMonth(yearAgo.getUTCMonth() - 12);
  const thirteen = new Date(now);
  thirteen.setUTCMonth(thirteen.getUTCMonth() - 13);
  const inquiries = await db
    .delete(siteInquiry)
    .where(lt(siteInquiry.createdAt, yearAgo))
    .returning({ id: siteInquiry.id });
  const pageviews = await db
    .delete(sitePageviewDaily)
    .where(lt(sitePageviewDaily.day, thirteen.toISOString().slice(0, 10)))
    .returning({ day: sitePageviewDaily.day });
  return { inquiries: inquiries.length, pageviews: pageviews.length };
}

/**
 * Deletes the site's rate-limit windows (`site-…:hour:<hash>`, `site-…:day:<hash>`) as soon as they end, so a hashed
 * visitor address is kept no longer than its window: at most an hour or a day (ADR 025). The worker runs it every
 * minute; other rate-limit rows keep the daily clean-up.
 */
export async function purgeSiteRateLimits(db: Executor, now = new Date()): Promise<number> {
  const hourAgo = new Date(now.getTime() - 3_600_000).toISOString();
  const dayAgo = new Date(now.getTime() - 86_400_000).toISOString();
  const res = await db.execute(sql`
    delete from rate_limit
    where (key like 'site-%:hour:%' and window_start <= ${hourAgo}::timestamptz)
       or (key like 'site-%:day:%' and window_start <= ${dayAgo}::timestamptz)`);
  return res.rowCount ?? 0;
}

/**
 * One fixed-window rate limit on the shared rate_limit table (PLT-04): counts this request and says whether it is
 * within `limit`, with the time the window resets for Retry-After.
 */
export async function allowSiteRequest(
  db: Executor,
  key: string,
  limit: number,
  windowSeconds: number,
  now = new Date(),
): Promise<{ allowed: boolean; resetAt: Date }> {
  const { count, resetAt } = await hitRateWindow(db, key, windowSeconds, now);
  return { allowed: count <= limit, resetAt };
}
