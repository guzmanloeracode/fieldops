import { sql } from "drizzle-orm";
import { check, date, index, integer, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";

// FieldOps Site (PRD §12, ADR 025): messages from the contact and Book a demo forms (SITE-06) and page-view counts
// (SITE-10). Neither belongs to an organization, so there is no row-level security; both survive the nightly demo
// reset (they aren't in wipeAll) and are trimmed by the worker's retention job instead.

/** A message from the site's contact or Book a demo form, or a Cloud Pro waitlist entry. Kept 12 months. */
export const siteInquiry = pgTable(
  "site_inquiry",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`uuidv7()`),
    kind: text("kind").notNull(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    company: text("company"),
    teamSize: text("team_size"),
    topic: text("topic"),
    message: text("message").notNull().default(""),
    locale: text("locale").notNull().default("en"),
    status: text("status").notNull().default("new"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    handledAt: timestamp("handled_at", { withTimezone: true }),
    /** When the operator was emailed about it; null while no email transport is configured. */
    notifiedAt: timestamp("notified_at", { withTimezone: true }),
  },
  (t) => [
    index("site_inquiry_status_created_idx").on(t.status, t.createdAt),
    index("site_inquiry_unnotified_idx")
      .on(t.createdAt)
      .where(sql`notified_at is null`),
    check("site_inquiry_kind_check", sql`${t.kind} in ('contact', 'demo', 'waitlist')`),
    check("site_inquiry_status_check", sql`${t.status} in ('new', 'handled', 'spam')`),
    check("site_inquiry_locale_check", sql`${t.locale} in ('en', 'id')`),
  ],
);

/**
 * Page views per day, page and referring host — the only analytics the site keeps. No IP address, user agent,
 * cookie or device identifier is stored, so no consent banner is needed. Kept 13 months.
 */
export const sitePageviewDaily = pgTable(
  "site_pageview_daily",
  {
    day: date("day").notNull(),
    path: text("path").notNull(),
    /** The referring site's host name; "" for direct visits and links within the site. */
    referrerHost: text("referrer_host").notNull().default(""),
    views: integer("views").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.path, t.referrerHost] })],
);
