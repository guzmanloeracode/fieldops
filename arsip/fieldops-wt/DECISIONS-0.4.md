# Release 0.4 "Get paid": decisions reported by the slice builders

Merged on `release/0.4`: billing, documents, assistant, ops (+ fix f933278). Still in progress: i18n (SET-05), pay
(FIN-05 online payments + POR-04 portal quotes/invoices). Owner decision 2026-11-10: the demo uses a **simulated
checkout** (clearly labeled test) until Stripe test keys are provided; the Stripe adapter is built and turns on when
`STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` are set; without keys and outside demo mode there is no Pay button, only
bank-transfer instructions.

## Billing (FIN-01 0.4 part, FIN-02/03/06/07, EXP-04, DSH revenue)
- Totals: pure functions in `packages/core/src/domain/billing.ts` with BigInt math; quote and invoice state rules.
- Quotes: a sent or expired quote can be revised back to draft. Approved and declined are final (duplicate to start
  again). A decision needs a sent quote that hasn't expired. An approved quote becomes a job (source `quote`).
- Void: drafts and unpaid invoices with no payments only.
- Labor: one line per technician, rounded up to the quarter hour, at the default tax rate; rate from billing settings.
- Invoice from a job: the approved quote's lines replace the service line; labor and parts (approved expense
  requests) are still added.
- Numbering: invoices get `invoice:<year>` numbers when issued (drafts have none), using the issue date in the org's
  time zone; quotes `quote:<year>`; gap-free per org and year via `org_counter`.
- Parts billed once (EXP-04): drafts count as billed, void invoices don't; the parts are row-locked while an invoice
  is saved.
- Reminders (FIN-06, 3/7/14 days overdue): stages that fall due together send one email for the latest stage;
  nothing is recorded while reminders are off. Hourly worker pass: expire quotes, mark overdue, send reminders.
- Receivables computed as of the end of each period. Revenue on the dashboard (invoiced, collected, outstanding) with
  CSV export, only for `dashboard.financial`.
- Customer emails (quote sent, invoice sent, receipt, reminder; en + id) through a `CustomerMailer` port.
- Service types gained a tax rate. Catalog (`/settings/catalog`) and billing settings (`/settings/billing`: terms,
  validity, labor rate, prefixes, reminders, payment instructions).
- Seed: catalog 8–12 items per org, quotes in every state, invoices with payments; approved quotes linked to existing
  manual jobs (source becomes `quote`); the demo portal customers (jamie.rivera@example.com, dewi.lestari@example.com)
  each have a sent quote and an unpaid invoice.

## Documents (FIN-04, AI-03, POR-04 reports, "job completed" email)
- `packages/documents`: @react-pdf/renderer; letterhead with a monogram in the brand color (darkened if too light;
  `org.logo` isn't stored as a file yet so the monogram is always drawn); en/id labels; money like `formatMoney`;
  repeated table headers, "Page 1 of 2" footers, PAID / VOID stamps; report photo grid + signature. Inter subset to
  Latin, embedded as data URLs. ~130 ms per document.
- Report writer `packages/ai/src/report.ts`: Claude `claude-opus-5-5` (override `AI_MODEL_REPORT`), effort medium,
  structured output, cached system prompt; fixture; unavailable.
- Flow: completing a job creates a draft report prefilled from the checklist, customer-visible notes and parts;
  `pending` when AI is on and quota is left (worker drafts it), else `skipped`. A synchronous "Draft with AI" too.
  The writer sees customer-visible notes only, never internal notes. A worker draft never overwrites edits made
  meanwhile.
- Customers only ever see a report someone sent. Editing a sent report, or completing the job again, puts it back
  to draft. Completing again redoes an untouched draft and keeps an edited one. Reopening does nothing.
- Share link `/share/reports/<token>`: HMAC over org, report and expiry, valid 30 days, no sign-in.
- Photos: the PDF embeds JPEG/PNG originals up to 4 MB and skips other formats; the AI gets the WebP thumbnails.
- Seed: reports for completed jobs of the last ~60 days, about two in three AI-drafted (logged as AI calls), some
  edited, a few drafts; Indonesian for Acme Teknik.
- API: `GET/PATCH /jobs/{id}/report`, `POST /jobs/{id}/report-draft`, `POST /jobs/{id}/report/send`,
  `GET /jobs/{id}/report/pdf`.

## Assistant (AI-02 Ask FieldOps)
- 7 read-only tools (search_jobs, get_job, list_sla_risks, technician_workload, revenue_summary, customer_history,
  pending_approvals), offered by role, max 50 rows, technicians only their own jobs, each call in its own short
  tenant transaction, max 8 tool calls per question (the 9th gets an error result asking the model to answer; the
  runner also stops after 10 requests). Revenue only with `dashboard.financial`.
- Tool results wrapped as `<tool_result>` JSON with `<`/`>` escaped (prompt-injection guard, tested with a hostile
  job description).
- Claude via the SDK tool runner, streamed, strict tools, `claude-opus-5-5` (override `AI_MODEL_ASSISTANT`), effort
  medium, caching on the system prompt and conversation tail, refusal handling. Keyword fixture runs the real tools.
- `POST /api/v1/ai/assistant` streams server-sent events over POST; `GET /ai/conversations`,
  `GET/DELETE /ai/conversations/{id}`. Conversations private, deleted 30 days after the last message (worker).
- Shares the intake quota and rate limits. Refused or failed answers aren't saved.
- Panel: ⌘J / Ctrl+J or a header button; tool chips, record links, safe markdown-lite, polite live region, history,
  starters, phone layout.
- Evals: 25 questions `packages/ai/evals/assistant.jsonl`, `pnpm eval:assistant`, expected values computed from the
  seeded DB at run time; not yet run against Claude (no API key on the server). Fixture baseline: 84% tools, 71%
  answer checks.

## Ops (JOB-13, SLA-04, NOT-04)
- Maintenance plans: occurrence n = start + n × interval (day/week/month/year × count), month ends don't drift (Jan 31
  → Feb 28/29 → Mar 31), end date inclusive. Jobs generated up to today + lead days, like `createJob`, idempotent via
  the unique index + `FOR UPDATE SKIP LOCKED` on the plan; generated on create/change and hourly in the worker.
- The plan's technician is only suggested: generated jobs arrive unassigned (normal conflict checks; nobody notified
  weeks ahead).
- A new rule or a resume continues from today after the dates that already have jobs (no backlog); other field
  changes apply to future jobs only; deleting a plan keeps its jobs. Generated jobs start their SLA clock at local
  midnight of the visit date.
- SLA pause: hold with reason `customer` pauses the resolution clock; any exit from hold ends it and shifts the
  deadlines by the paused span in the policy's time basis (business hours count business minutes); started minutes
  count as whole ones; while paused the resolution state stays as it was; a priority change keeps paused minutes.
  The monitor skips paused clocks. Timeline records the pause and its length; badges show "Paused".
- Daily digest: hourly pass, sends at 07:00–07:59 local time, one email per recipient per local day (row in
  `daily_digest` in the same transaction); owners by default, admins who opt in; email-only (in-app null).
  Yesterday's KPIs (jobs created/completed, SLA compliance, first-visit completion, revenue invoiced/collected),
  overdue jobs, pending approvals.
- API: `GET/POST /recurrences`, `GET/PATCH/DELETE /recurrences/{id}`.
- Seed: 224 plans, 47 generated jobs, one job paused waiting for the customer (Acme Air), yesterday's digest rows.
