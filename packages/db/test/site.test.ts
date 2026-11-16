import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  allowSiteRequest,
  countSiteInquiries,
  deleteSiteInquiry,
  insertSiteInquiry,
  listSiteInquiries,
  markSiteInquiriesNotified,
  purgeSiteData,
  purgeSiteRateLimits,
  recordSitePageview,
  setSiteInquiryStatus,
  sitePageviewStats,
  unnotifiedSiteInquiries,
} from "../src/repos/site";
import * as s from "../src/schema";
import { wipeAll } from "../src/seed";
import { freshDatabase, pgErrorOf, type TestDb } from "./helpers";

// FieldOps Site (ADR 025): inquiries and page views are written and read by the web role (no organization, no
// RLS), survive the nightly demo reset and are trimmed by retention.

let t: TestDb;
const NOW = new Date("2026-11-12T10:00:00Z");
const draft = {
  kind: "demo" as const,
  name: "Rina Wijaya",
  email: "rina@example.com",
  company: "Sejuk Teknik",
  teamSize: "6-15" as const,
  topic: "dispatch",
  message: "",
  locale: "id" as const,
};

beforeAll(async () => {
  t = await freshDatabase();
});
afterAll(async () => t?.close());

describe("site inquiries (SITE-06)", () => {
  it("are stored, listed, counted, marked and deleted by the web role", async () => {
    const { id } = await insertSiteInquiry(t.app, draft);
    await insertSiteInquiry(t.app, {
      ...draft,
      kind: "contact",
      email: "budi@example.com",
      message: "Hello there!",
    });
    expect((await listSiteInquiries(t.app)).map((r) => r.email)).toEqual([
      "budi@example.com",
      "rina@example.com",
    ]);
    expect((await listSiteInquiries(t.app, { kind: "demo" })).map((r) => r.id)).toEqual([id]);
    expect(await countSiteInquiries(t.app)).toEqual({ new: 2, handled: 0, spam: 0 });

    expect(await setSiteInquiryStatus(t.app, id, "handled", NOW)).toBe(true);
    const [handled] = await listSiteInquiries(t.app, { status: "handled" });
    expect(handled).toMatchObject({ id, status: "handled", handledAt: NOW });
    expect(await setSiteInquiryStatus(t.app, id, "new")).toBe(true);
    expect(
      (await listSiteInquiries(t.app, { status: "new" })).find((r) => r.id === id)?.handledAt,
    ).toBeNull();

    expect(await deleteSiteInquiry(t.app, id)).toBe(true);
    expect(await deleteSiteInquiry(t.app, id)).toBe(false);
  });

  it("rejects unknown kinds and statuses in the database too", async () => {
    expect(
      await pgErrorOf(
        t.app.insert(s.siteInquiry).values({ kind: "sales", name: "x", email: "x@example.com" }),
      ),
    ).toMatch(/site_inquiry_kind_check/);
    expect(
      await pgErrorOf(
        t.app
          .insert(s.siteInquiry)
          .values({ kind: "demo", name: "x", email: "x@example.com", status: "done" }),
      ),
    ).toMatch(/site_inquiry_status_check/);
  });

  it("hands new inquiries of the last week to the operator email once", async () => {
    const recent = await insertSiteInquiry(t.owner, { ...draft, email: "new@example.com" });
    const old = await insertSiteInquiry(t.owner, { ...draft, email: "old@example.com" });
    await t.owner
      .update(s.siteInquiry)
      .set({ createdAt: new Date("2026-10-01T00:00:00Z") })
      .where(eq(s.siteInquiry.id, old.id));
    const pending = await unnotifiedSiteInquiries(t.owner, NOW);
    expect(pending.map((r) => r.id)).toContain(recent.id);
    expect(pending.map((r) => r.id)).not.toContain(old.id);
    await markSiteInquiriesNotified(t.owner, [recent.id], NOW);
    expect((await unnotifiedSiteInquiries(t.owner, NOW)).map((r) => r.id)).not.toContain(recent.id);
  });

  it("survives the nightly demo reset", async () => {
    await insertSiteInquiry(t.owner, { ...draft, email: "keep@example.com" });
    await recordSitePageview(t.owner, { path: "/keep", referrerHost: "" }, NOW);
    await wipeAll(t.owner);
    expect((await listSiteInquiries(t.owner)).some((r) => r.email === "keep@example.com")).toBe(true);
    expect((await sitePageviewStats(t.owner, 30, NOW)).pages.some((p) => p.path === "/keep")).toBe(true);
  });
});

describe("site page views (SITE-10)", () => {
  it("counts views per day, page and referrer and fills empty days", async () => {
    const day = (iso: string) => new Date(`${iso}T12:00:00Z`);
    await recordSitePageview(t.app, { path: "/pricing", referrerHost: "google.com" }, day("2026-11-10"));
    await recordSitePageview(t.app, { path: "/pricing", referrerHost: "google.com" }, day("2026-11-10"));
    await recordSitePageview(t.app, { path: "/pricing", referrerHost: "" }, day("2026-11-12"));
    await recordSitePageview(t.app, { path: "/id", referrerHost: "github.com" }, day("2026-11-12"));
    await recordSitePageview(t.app, { path: "/old", referrerHost: "" }, day("2026-09-01"));

    const stats = await sitePageviewStats(t.app, 30, NOW);
    expect(stats.days).toHaveLength(30);
    expect(stats.days.at(-1)).toEqual({ day: "2026-11-12", views: 3 });
    expect(stats.days.find((d) => d.day === "2026-11-10")?.views).toBe(2);
    expect(stats.days.find((d) => d.day === "2026-11-11")?.views).toBe(0);
    expect(stats.pages[0]).toEqual({ path: "/pricing", views: 3 });
    expect(stats.pages.some((p) => p.path === "/old")).toBe(false);
    expect(stats.referrers).toEqual([
      { host: "google.com", views: 2 },
      { host: "github.com", views: 1 },
    ]);
  });

  it("trims inquiries after 12 months and page views after 13", async () => {
    const old = await insertSiteInquiry(t.owner, { ...draft, email: "ancient@example.com" });
    await t.owner
      .update(s.siteInquiry)
      .set({ createdAt: new Date("2025-10-01T00:00:00Z") })
      .where(eq(s.siteInquiry.id, old.id));
    await recordSitePageview(
      t.owner,
      { path: "/ancient", referrerHost: "" },
      new Date("2025-09-30T12:00:00Z"),
    );
    await recordSitePageview(
      t.owner,
      { path: "/recent", referrerHost: "" },
      new Date("2025-11-01T12:00:00Z"),
    );
    const purged = await purgeSiteData(t.owner, NOW);
    expect(purged.inquiries).toBeGreaterThanOrEqual(1);
    expect(purged.pageviews).toBe(1);
    expect((await listSiteInquiries(t.owner)).some((r) => r.id === old.id)).toBe(false);
  });

  it("rate-limits per key in a fixed window", async () => {
    const results = [];
    for (let i = 0; i < 6; i++)
      results.push((await allowSiteRequest(t.app, "site-inquiry:ip:abc", 5, 3600, NOW)).allowed);
    expect(results).toEqual([true, true, true, true, true, false]);
    const { resetAt } = await allowSiteRequest(t.app, "site-inquiry:ip:abc", 5, 3600, NOW);
    expect(resetAt.toISOString()).toBe("2026-11-12T11:00:00.000Z");
  });

  it("forgets a hashed visitor as soon as the window ends", async () => {
    const at = new Date("2026-11-12T10:20:00Z");
    await allowSiteRequest(t.owner, "site-inquiry:hour:h1", 5, 3600, at);
    await allowSiteRequest(t.owner, "site-inquiry:day:h1", 20, 86_400, at);
    await allowSiteRequest(t.owner, "portal-link:ip:1.2.3.4", 20, 3600, at);
    const keys = async () =>
      (
        await t.owner.execute(
          sql`select key from rate_limit where key like '%h1' or key like 'portal-link%' order by key`,
        )
      ).rows.map((r) => (r as { key: string }).key);
    // Inside both windows nothing goes.
    await purgeSiteRateLimits(t.owner, new Date("2026-11-12T10:59:00Z"));
    expect(await keys()).toEqual(["portal-link:ip:1.2.3.4", "site-inquiry:day:h1", "site-inquiry:hour:h1"]);
    // The hour window (10:00–11:00) has ended; the day window (from 00:00) hasn't; other limits aren't touched.
    await purgeSiteRateLimits(t.owner, new Date("2026-11-12T11:00:00Z"));
    expect(await keys()).toEqual(["portal-link:ip:1.2.3.4", "site-inquiry:day:h1"]);
    await purgeSiteRateLimits(t.owner, new Date("2026-11-13T00:00:00Z"));
    expect(await keys()).toEqual(["portal-link:ip:1.2.3.4"]);
  });
});
