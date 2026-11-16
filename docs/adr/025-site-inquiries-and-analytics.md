# ADR 025: Site messages and page views live in FieldOps Web, behind an operator password

**Status:** accepted · 2026-11-12 · implemented in Site 1.0

**Context.** FieldOps Site (PRD §12) is a static export served by nginx. Two things on it need a server: the
contact and Book a demo form (SITE-06: validated on the server, a honeypot, a rate limit, delivered by email and
stored) and privacy-friendly analytics that need no cookie banner (SITE-10). The public demo resets every night by
truncating every table it seeds and deleting every account, there is no sending domain for email yet (PRD §23
#11), and the server has little memory to spare for another service.

**Decision.**

- **Where.** FieldOps Web answers both. The site's nginx forwards `POST /api/contact` to
  `/api/site/inquiries` and `POST /api/hit` to `/api/site/hits` over the Compose network, so the site stays static,
  the browser talks to one origin and no CORS is involved. Two tables without an organization and without
  row-level security, `site_inquiry` and `site_pageview_daily` (migration 0006), are written by the web role. They
  aren't in the demo reset's `wipeAll`.
- **Form.** One zod schema in `@fieldops/shared` (`parseSiteInquiry`) returns one error code per field; the site
  mirrors the limits without zod (a test keeps them equal). The enhanced form posts JSON and gets `201`, `400`
  with codes, or `429` with `Retry-After`; without JavaScript the browser posts the form and gets a small HTML
  page in the visitor's language. Bots are filtered by a honeypot (answered like a success, nothing stored), by
  the time the form was open as measured in the browser (under 3 s is refused; a no-JavaScript post has no
  timing), and by per-visitor limits of 5 an hour and 20 a day (`SITE_INQUIRY_*_LIMIT`). The visitor key is the IP
  address hashed with the server secret, in the existing `rate_limit` table; the worker deletes a site window's
  row within a minute of the window ending, so a hashed address is kept at most a day (an hour for the hourly
  windows). Logs carry the inquiry id and kind, never the message or the address.
- **Delivery.** Messages are stored first. The worker emails the operator (`OPERATOR_EMAIL`, in
  `OPERATOR_LOCALE`) once a minute about new messages from the last 7 days, with Reply-To set to the visitor, only
  when Resend or SMTP is configured. The notice goes straight to the transport, never through `email_outbox`,
  whose rows the public demo shows to its visitors. Until a transport exists the operator page is the inbox.
- **Operator page.** `/operator` in the web app, behind HTTP Basic auth with `OPERATOR_PASSWORD` (user
  `operator`): the proxy sends the challenge, the page and its server actions check again with a constant-time
  comparison, and without the variable the page doesn't exist. Not a FieldOps account, because the demo reset
  deletes every account each night and demo visitors share the owner logins.
- **Page views.** A tiny beacon posts the path (and, on the first page only, the referrer) with `sendBeacon`. The
  server keeps a count per day, path and referring host — no IP address, user agent, cookie or identifier — and
  drops bots by user agent, malformed paths and visitors over 120 views an hour. The beacon stays quiet under Do
  Not Track, Global Privacy Control and automation (`navigator.webdriver`).
- **Retention.** The worker's nightly maintenance deletes messages older than 12 months and page views older than
  13 months.

**Consequences.** The site has no backend of its own to run, and a message is never lost for lack of email. The
operator password is one shared secret in `/etc/fieldops/fieldops.env`; rotating it means editing the file and
restarting `web`. Page views are approximate by design (no visitor identity, so no unique visitors, sessions or
funnels). A self-hosted FieldOps that doesn't run the site simply never receives these requests.
