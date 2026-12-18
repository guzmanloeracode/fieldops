# Slice: backend — worktree /root/fieldops-wt/site-backend, site port 3304, web dev 3104 (dev DB fieldops-devdb :55432)

Contact & Book a demo (SITE-06), privacy-friendly analytics (SITE-10) and the operator page, across apps/site,
apps/web, packages/db, packages/shared, packages/email and apps/worker.
Files — site: src/views/contact.tsx, src/components/contact/**, src/components/shell/beacon.tsx,
messages/{en,id}/contact.json, e2e/contact.spec.ts. Web/db/worker: new migration packages/db/drizzle/0006_site.sql
(+ schema file packages/db/src/schema/site.ts exported like the others, + drizzle meta/journal the way existing
migrations do it), packages/db/src/repos/site.ts, zod schemas in packages/shared, route handlers
apps/web/src/app/api/site/inquiries/route.ts and api/site/hits/route.ts, the operator page under
apps/web/src/app/operator/** with basic auth in apps/web/src/proxy.ts (+ env.ts), a worker job for operator emails
and retention, an email template in packages/email, unit/int tests, apps/web/e2e/operator.spec.ts, infra/deploy/e2e.sh
(pass OPERATOR_PASSWORD to the e2e web container and the site Playwright run), .env.example,
docs/adr/025-site-inquiries-and-analytics.md, docs/RUNBOOK.md (operator section).

Design (decided):
- Tables, no organization and no RLS, granted to fieldops_app like the other app tables, NOT in wipeAll (they
  survive the nightly demo reset): site_inquiry (id uuid, kind contact|demo|waitlist, name, email, company null,
  team_size null (enum of ranges), topic null, message, locale en|id, status new|handled|spam, created_at,
  handled_at, notified_at) and site_pageview_daily (day date, path text, referrer_host text default '', views int;
  PK (day, path, referrer_host)).
- POST /api/site/inquiries: JSON or form-encoded (no-JS fallback); zod validation (lengths, email); honeypot field
  `website` must be empty (if filled: pretend success, store nothing); `started_at` at least 3 s before submit; rate
  limit per hashed IP (5/hour, 20/day — reuse the existing rate_limit table/helper). JSON → 201 {ok:true} /
  400 {errors:{field:code}} / 429 with Retry-After; form-encoded → 303 to /contact?sent=1 (or /id/…, /demo by kind
  and locale) or back with ?error=… . Never log the message body.
- POST /api/site/hits: {p: path, r: referrer, l: locale}; path must look like a site path (^/[a-z0-9/-]{0,120}$),
  referrer reduced to its host (own host → ''), bots dropped by user agent, rate limit per hashed IP 120/hour; upsert
  views+1 for today (UTC). No IP, user agent or cookie stored. 204.
- Site beacon (src/components/shell/beacon.tsx): on first load and each client-side navigation,
  navigator.sendBeacon('/api/hit', …) unless navigator.webdriver, DNT or GPC is set; tiny, no dependencies.
- Contact page (kinds contact and demo): accessible form (labels, required markers, inline errors tied with
  aria-describedby, an error summary focused on submit, a success panel focused after sending); fields name, email,
  company (optional), team size (select), topic (contact: general, self-hosting, API & integrations, Cloud Pro
  waitlist — preselected by ?topic=waitlist; demo: what should we cover), message; honeypot hidden from people and
  assistive tech; enhanced with fetch, works without JS through the form post. Copy says replies come by email and
  what is stored (link to privacy).
- Operator page /operator in the web app: HTTP Basic auth (user `operator`, password OPERATOR_PASSWORD) enforced in
  proxy.ts with a 401 challenge and re-checked on the server (timing-safe); OPERATOR_PASSWORD unset → 404. noindex.
  Lists inquiries (filter by status/kind, mark handled/spam, delete) and site views (last 30 days: total per day,
  top pages, top referrers). Follow the web app's UI components and message conventions.
- Worker: every minute (or on NOTIFY) new inquiries with notified_at null → if OPERATOR_EMAIL and a real transport
  (RESEND_API_KEY or SMTP_URL) are set, send a plain notification email directly (never through the demo-captured
  outbox, never to the visitor) and set notified_at; otherwise leave them. Daily retention: delete inquiries older
  than 12 months and page views older than 13 months.
- Tests: unit tests for validation and referrer/bot handling; DB integration test (test:int) for the repo; web
  e2e operator.spec.ts (401 without auth, a submitted inquiry is listed, mark handled); site e2e contact.spec.ts
  against serve.mjs with E2E_WEB_URL pointing at your web dev server (submit both kinds, field errors, honeypot,
  no-JS form post via the request API, beacon request sent). Run web parts with the web dev server on :3104 against
  the dev DB (migrate it first), all under the flock. The full image E2E isn't needed from you; I run the release
  gates after merging.
