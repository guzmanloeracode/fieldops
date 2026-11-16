import {
  markSiteInquiriesNotified,
  purgeSiteData,
  purgeSiteRateLimits,
  unnotifiedSiteInquiries,
  type Database,
} from "@fieldops/db";
import { renderEmail } from "@fieldops/email";
import { createSender } from "./email";
import { env } from "./env";
import { log } from "./log";

// FieldOps Site (SITE-06, ADR 025): emails the operator about new contact and demo messages, and trims old site
// data. The notice goes straight to the transport — never through email_outbox, whose rows the public demo captures
// for its visitors to read — and only when both OPERATOR_EMAIL and a real transport (Resend or SMTP) are set.

/** Sends one notice per new inquiry and marks it; returns how many were sent. */
export async function notifyOperator(db: Database, now = new Date()): Promise<number> {
  const to = env.operatorEmail;
  const send = createSender();
  if (!to || !send) return 0;
  const pending = await unnotifiedSiteInquiries(db, now);
  let sent = 0;
  for (const row of pending) {
    try {
      const rendered = await renderEmail({
        kind: "site.inquiry",
        to,
        locale: env.operatorLocale,
        props: {
          kind: row.kind as "contact" | "demo" | "waitlist",
          name: row.name,
          email: row.email,
          company: row.company,
          teamSize: row.teamSize,
          topic: row.topic,
          message: row.message,
          visitorLocale: row.locale,
          url: new URL("/operator?status=new", env.appUrl).toString(),
        },
      });
      await send({
        to_email: to,
        subject: rendered.subject,
        html: rendered.html,
        text: rendered.text,
        reply_to: row.email,
      });
      await markSiteInquiriesNotified(db, [row.id], now);
      sent += 1;
    } catch (err) {
      // Left unmarked: the next run tries again (for 7 days, then it only shows on the operator page).
      log.error({ err, inquiry: row.id }, "operator notice failed");
    }
  }
  return sent;
}

/**
 * The site's minute job: forget hashed visitor addresses whose rate-limit window has ended (kept at most a day),
 * then email the operator about new messages.
 */
export async function siteMinute(db: Database, now = new Date()): Promise<number> {
  await purgeSiteRateLimits(db, now);
  return notifyOperator(db, now);
}

/** Retention: inquiries 12 months, page views 13 months. Runs with the nightly maintenance job. */
export async function purgeSite(db: Database, now = new Date()) {
  const purged = await purgeSiteData(db, now);
  if (purged.inquiries || purged.pageviews) log.info(purged, "site data trimmed");
  return purged;
}
