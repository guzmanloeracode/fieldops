# FieldOps 0.4 "Get paid": shared brief for every slice agent

You are building ONE slice of FieldOps release 0.4 in parallel with four other agents. Read this file fully, then
your slice spec (in your prompt). The main session merges the slices, runs the image E2E and releases.

## The product and the repo

FieldOps is a public, production-grade field service management SaaS (github.com/guzmanloeracode/fieldops, live at
fieldops.tinggalpake.com). It must read as a real product: never mention portfolios, showcases or Upwork anywhere
(code, comments, docs, commits, UI).

Read first, in this order: `docs/ARCHITECTURE.md`, `CONTRIBUTING.md`, `docs/PRD.md` (the sections named in your
slice spec, plus §5.2 permissions, §9.1 AI principles, §13 non-functional, §18 quality), and the code of a similar
0.3 feature as your pattern (services in `packages/core/src/services`, repos in `packages/db/src/repos`, pages
under `apps/web/src/app/(app)`, API routes in `apps/web/src/app/api/v1` + `apps/web/src/server/api/openapi.ts`).

## The foundation (already committed on `release/0.4`, commit `298e4f2`)

- **Migration `packages/db/drizzle/0004_get_paid.sql`** and schema `packages/db/src/schema/paid.ts`: `catalog_item`,
  `quote`, `quote_line`, `invoice`, `invoice_line`, `payment`, `invoice_reminder`, `service_report`,
  `job_recurrence`, `assistant_conversation`, `assistant_message`, `daily_digest`, all with RLS; audit triggers on
  the business tables; live triggers on `quote`, `invoice`, `payment` (kinds `quote`/`invoice`, already accepted by
  `apps/web/src/server/live.ts` and `components/app/live-events.tsx`, forwarded to office roles).
  New columns: `job.sla_paused_at`, `job.sla_paused_minutes`, `job.recurrence_id`, `job.occurrence_date` (unique per
  plan + date), `service_type.tax_rate_bps`, `customer.locale`. `user.locale` already existed (default `en`).
- **Shared constants** (`packages/shared/src/constants.ts`, "0.4 Get paid" block): `LOCALES`, `CATALOG_ITEM_KINDS`,
  `LINE_KINDS`, `DISCOUNT_TYPES`, `QUOTE_STATUSES`, `INVOICE_STATUSES`, `PAYMENT_METHODS`, `REMINDER_DAYS`,
  `DEFAULT_BILLING_SETTINGS`, `REPORT_STATUSES`, `RECURRENCE_UNITS`, `ASSISTANT_ROLES`; job sources `quote` and
  `recurring`; job events `invoiced`, `report_sent`; notification events `quote_decided`, `payment_received`,
  `daily_digest`; AI features `assistant`, `report`. Don't edit this file unless your spec says so; if you need a
  new constant, put it in your own contracts file.
- **Contracts files** (empty, yours to fill): `packages/shared/src/{billing,reports,recurrences,assistant}.ts`, already
  exported from the shared index.
- **Permissions** (`packages/core/src/domain/permissions.ts`): `billing.manage` (office: quotes, invoices,
  payments), `catalog.manage` and `billing.settings` (owner, admin), `reports.write` (office or assigned
  technician), `recurrences.manage` (office), `assistant.use` (everyone; tools filter by role),
  `dashboard.financial` (owner, admin) already existed.
- **Organization settings** (`OrganizationSettings` in `packages/core/src/services/types.ts`, stored snake_case in
  `organization.settings`, defaults in `packages/db/src/repos/organization.ts` `toSettings`): `billing`
  (paymentTermsDays, quoteValidityDays, laborRateMinor per hour, invoicePrefix, quotePrefix, remindersEnabled,
  paymentInstructions) and `locale` (customers' default language).
- **Records:** `JobRecord` gained `slaPausedAt`, `slaPausedMinutes`, `recurrenceId`, `occurrenceDate`;
  `ServiceTypeRecord.taxRateBps?`; `CustomerRecord.locale?`.
- **Store keys, one per slice, already wired everywhere:** `billing` (BillingRepo), `reports` (ReportRepo),
  `recurrences` + `digest` (RecurrenceRepo, DigestRepo), `assistant` (AssistantRepo). Each is an empty interface in
  its own file (`packages/core/src/services/{billing,report,recurrence,assistant}-types.ts`), an empty DB repo
  (`packages/db/src/repos/{billing,reports,recurrences,assistant}.ts`) and an empty in-memory repo
  (`packages/core/src/test/memory-{billing,reports,ops,assistant}.ts`). Fill in YOUR files; never edit another
  slice's.
- **Seed hooks** (`packages/db/src/seed/{billing,reports,recurrences,assistant}.ts`, faker offsets 9–12), called in
  `seedOrg` in this order: recurrences, billing, reports, assistant (after AI, before notifications and audit).
  `wipeAll` already truncates the new tables. Keep the seed deterministic; never reorder existing random draws.
- **i18n namespaces** registered in `apps/web/src/i18n/request.ts`: `billing`, `reports`, `recurrences`, `assistant`
  (`apps/web/messages/en/<ns>.json`, now `{}`). Settings tabs `tabs.catalog`/`tabs.billing` exist.
- **Web:** nav links `/quotes` and `/invoices` (office), settings tabs `/settings/catalog` and `/settings/billing`;
  each has a placeholder page (and a `billing.manage` layout guard for /quotes and /invoices) that the billing slice
  replaces.
- **`packages/documents`** (`@fieldops/documents`, `@react-pdf/renderer` 4.9.0, in the web app's
  `serverExternalPackages`): document view models (`QuoteDocument`, `InvoiceDocument`, `ServiceReportDocument`) and
  plain placeholder renderers `renderQuotePdf`, `renderInvoicePdf`, `renderServiceReportPdf` returning PDF bytes. The
  documents slice makes them branded; everyone else only calls them.

## Ground rules

- **Where:** work ONLY in your worktree `/root/fieldops-wt/<slice>` (branch `feat/04-<slice>`, deps installed).
  Never edit `/root/fieldops` or another worktree. Never push, deploy, touch production containers, compose files or
  nginx, or run `infra/deploy/release.sh` / `infra/deploy/e2e.sh`.
- **Memory (the server has NO swap and runs production sites; five agents share it):** wrap every heavy command in
  `flock /tmp/fieldops-heavy.lock -c '…'`: anything on `apps/web` (tsc, eslint, vitest), `pnpm lint`,
  `pnpm typecheck`, `pnpm test`, `pnpm verify`, `pnpm test:int` / `pnpm --filter @fieldops/db test:int`, any
  `next dev`, any Playwright or Chromium run. NEVER run `next build` or any docker build. Outside the lock you may run
  single-file vitest runs and `tsc --noEmit -p` for one package of packages/{core,shared,db,ai,documents,email}, with
  `NODE_OPTIONS=--max-old-space-size=1024`. Hold the lock as briefly as you can.
- **Your dev database:** owner URL `postgres://fieldops:fieldops@127.0.0.1:55432/fieldops_<slice>` (create it with
  `docker exec fieldops-devdb psql -U fieldops -c 'create database fieldops_<slice>'` if missing). Migrate:
  `MIGRATION_DATABASE_URL=<owner url> APP_DB_PASSWORD=app-dev pnpm db:migrate`; seed:
  `MIGRATION_DATABASE_URL=<owner url> DEMO_PASSWORD=demo-dev-password pnpm db:seed`. Web runtime URL:
  `postgres://fieldops_app:app-dev@127.0.0.1:55432/fieldops_<slice>`.
- **Dev server and Playwright:** inside the lock, for at most ~15 minutes per window:
  `DEMO_MODE=true AI_PROVIDER=fixture DATABASE_URL=<runtime url> APP_URL=http://localhost:<port>
  DEMO_PASSWORD=demo-dev-password NODE_OPTIONS=--max-old-space-size=1536 pnpm --filter @fieldops/web exec next dev
  --port <port>` in the background, then `PLAYWRIGHT_BASE_URL=http://localhost:<port> pnpm --filter @fieldops/web
  exec playwright test e2e/<spec>.spec.ts e2e/a11y.spec.ts`. Stop the server by its PID (find it with
  `ss -ltnp | grep :<port>`); never `pkill -f <pattern>` (it once killed the agent's own shell). Run the worker the
  same way if your feature needs it (`pnpm --filter @fieldops/worker exec tsx src/index.ts` with
  `DATABASE_URL=<owner url>`). Ports: billing 3101, documents 3102, assistant 3103, ops 3104, i18n 3105.
- **Patterns:** services in packages/core depend only on the `Store` interface, check permissions with
  `assertCan`, validate with `parseInput` and the shared Zod schemas, throw DomainErrors; repositories always filter
  by `organization_id` (RLS is the second layer); server actions via `action()` / `runService()`
  (`apps/web/src/server/context.ts`); API routes via the existing handler helpers, registered in `openapi.ts`
  (snake_case DTOs, RFC 9457 problems, idempotency keys on POST); notifications through `notify()`; emails through
  the outbox (React Email in `packages/email`); background work in the worker with pg-boss schedules or claim loops
  (see `apps/worker/src`). Money is integer minor units + currency (ADR 009, `packages/core/src/domain/money.ts`).
  Pages that load data get a `loading.tsx` skeleton; 404 checks go in the segment `layout.tsx` (guards.ts). No
  `<Link>` to a route that doesn't exist (its prefetch hangs and breaks axe `networkidle`). shadcn/ui components,
  phone-first for technician screens, WCAG AA (axe runs on every page).
- **Strings:** user-facing strings in YOUR namespace file under `apps/web/messages/en/` only (English; the i18n
  slice adds Indonesian for the existing namespaces, and the new ones get translated after the merge). Don't
  hard-code English in components.
- **No schema or migration changes.** The foundation should cover you. If you're truly blocked, stop and say so in
  your report rather than adding a migration.
- **Merge-friendliness:** new code in new files. Touch shared files minimally (`packages/core/src/index.ts`
  exports, `openapi.ts`, the job page `apps/web/src/app/(app)/jobs/[number]/page.tsx`, the customer page, the app
  layout, `apps/worker/src/index.ts`, `packages/email/src/index.ts`, `packages/ai/src/index.ts`,
  `apps/web/src/server/ai.ts`): add a section component or a registration line rather than rewriting. Five agents
  touch these files.
- **AI code:** before writing anything that calls Claude, load the `claude-api` skill and follow it (current SDK
  APIs: tool runner, streaming, structured outputs, prompt caching, refusals). Every model sits behind a port with
  three implementations, like intake (`packages/ai`): Claude when `ANTHROPIC_API_KEY` is set, a deterministic
  fixture for E2E (`AI_PROVIDER=fixture`), and "unavailable" (the manual flow works). Log every call in
  `ai_interaction`, count it against the monthly quota and the rate limits (see `packages/core/src/services/ai.ts`).
  No transaction waits on a model call.
- **The release E2E (`infra/deploy/e2e.sh`) runs the web image only, with no worker**, and with `AI_PROVIDER=fixture`.
  Anything your Playwright spec checks must happen in the web request path (e.g. generate on create, a synchronous
  "Draft with AI" action); worker-only behavior (schedules, claim loops) is covered by integration tests.
- **Tests:** unit tests for every new core function (core coverage thresholds 90/90/90/80 are enforced; aim for
  100% lines), Testcontainers integration tests for new repository code in `packages/db/test`, a Playwright spec
  `apps/web/e2e/<slice>.spec.ts`, and every new page in `apps/web/e2e/a11y.spec.ts`. Existing specs must keep
  passing. Close every `browser.newContext()` you open, awaited, before the test ends. Specs that open pages with the
  event stream should stub `/api/v1/stream` with a 204 where they wait for `networkidle` (see existing specs).
- **Done =** `flock /tmp/fieldops-heavy.lock -c 'pnpm verify'` passes in your worktree, your Playwright spec and the
  a11y spec passed against your dev server, and everything is committed on your branch (Conventional Commits,
  one-line subjects, each message ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; git
  identity is already configured). Then reply with a SHORT report (under 400 words): what you built, every shared
  file you touched, anything left undone, decisions worth recording in the PRD/ADRs, and the E2E specs you ran.
  Don't edit `docs/PRD.md`, `README.md` or `CHANGELOG.md` (the main session does).
