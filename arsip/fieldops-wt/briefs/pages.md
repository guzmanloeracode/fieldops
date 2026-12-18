# Slice: pages — worktree /root/fieldops-wt/site-pages, port 3302

Features hub + 4 feature pages, Use cases hub + 3, Pricing, Legal.
Files: apps/site/src/views/{features,feature,use-cases,use-case,pricing,legal}.tsx, src/components/marketing/**
(new: feature sections with Shot, CTA band, FAQ via <details>, pricing cards, comparison table, sample-scenario
notice), messages/{en,id}/{features,useCases,pricing,legal}.json, e2e/pages.spec.ts.

- Feature pages describe what FieldOps really does today — facts from CHANGELOG.md, README.md and docs/PRD.md
  "As built" notes; promise nothing unbuilt. Dispatch: board, lanes, conflicts, working hours, map, live updates,
  SLA. Technician app (route featuresMobile): the technician workspace works in the phone browser today (My day, job
  page, checklist, photos, signature, time, parts requests); the native app (Expo, offline, push) is labelled
  "in development", no store badges. AI: smart intake from portal requests, Ask FieldOps assistant (read-only
  tools), service report writer, MCP server; people stay in control; AI is optional and needs a provider key.
  Payments: catalog, quotes approved online, invoices, reminders, online card payments (Stripe; the demo uses a
  labelled simulated checkout), PDFs, customer portal. Each page: PageHeader with breadcrumbs, 3–5 sections
  alternating text and Shot, a "how it works" list, related features, CTA band. Features hub: overview grid.
- Use cases (HVAC, cleaning, property maintenance) + hub: a clearly labelled "Sample scenario" (fictional company,
  e.g. a 6-technician HVAC team), their problems, how FieldOps features map to them, a day-in-the-life walkthrough
  with Shots; no fake quotes or results.
- Pricing (owner's decision): Self-hosted — Free, MIT, your server, Docker Compose, every feature (CTA GitHub +
  docs). Cloud preview — Free during preview, your own organization on our servers, preview data resets every night
  while Cloud is in preview (CTA sign up → appUrl("/sign-up")). Cloud Pro — "Coming soon", planned price
  PLANNED_PRO_PRICE_USD per user per month labelled "planned", what it adds (data kept, backups, priority support,
  higher AI and API limits), CTA "Join the waitlist" → href(locale,"contact") + "?topic=waitlist". A plain
  comparison table; FAQ with 6–8 honest answers (nightly reset, self-hosting requirements, AI keys, card payments via
  Stripe and its availability in Indonesia stated honestly, languages, license, no launch date promised for Pro).
  JSON-LD: FAQPage + SoftwareApplication with a 0 USD offer.
- Legal (privacy, terms): a clear "Sample text — have it reviewed by a lawyer before use" notice at the top, but
  accurate about this site: the contact form stores name, email, company, team size, topic, message and language in
  FieldOps' database to answer you, kept 12 months; page views are counted per page and day with the referring
  site's domain only — no cookies, no IP addresses or device identifiers stored; the live demo's shared accounts and
  nightly reset; hosting on our own server behind Cloudflare; contact through the contact page. Terms: sample SaaS
  terms; the code is MIT.
- e2e/pages.spec.ts: each of your pages in both languages has one h1, breadcrumbs, canonical + hreflang links, an
  og:image that loads; the pricing waitlist link carries ?topic=waitlist; sample labels visible on use cases and
  legal; axe light+dark for each page.
