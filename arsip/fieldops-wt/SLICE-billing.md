# Slice: billing (feat/04-billing, worktree /root/fieldops-wt/billing, DB fieldops_billing, port 3101)

Scope: FIN-01 (catalog), FIN-02 (quotes, staff side), FIN-03 (invoices), EXP-04, FIN-06, FIN-07, the manual half of
FIN-05 (recording payments), and the revenue parts of DSH-01/DSH-02. PRD §8.8, §8.6 (EXP-04), §8.10, §16.3, §17.2.
The customer side (POR-04: viewing and approving quotes, paying invoices in the portal) and Stripe Checkout come in a
later phase built on top of your services: design them so that phase only adds a payment provider, a webhook and
portal pages (it will call your `decideQuote` and `recordPayment`).

1. **Totals and lifecycle domain** (`packages/core/src/domain/billing.ts`, pure, exhaustively tested): line net =
   quantity × unit price rounded half away from zero; subtotal; document discount (percent in bps or an amount, capped
   at the subtotal) allocated to lines proportionally with largest-remainder so allocations sum exactly; line tax =
   round((net − allocated discount) × rate); total = subtotal − discount + tax. USD and IDR, zero lines, 100%
   discount, mixed rates, rounding edges. Quote states draft → sent → approved | declined | expired (decide whether a
   sent quote can go back to draft for revision, and document it). Invoice states draft → sent → paid; sent → overdue
   (worker); payments covering the total → paid; void with a reason (decide the rule for invoices with payments).
   Numbers through `org_counter` (`quote:<year>`, `invoice:<year>`) with the prefixes from settings and
   `formatYearlyNumber`; invoice numbers are assigned when issued (no gaps), quote numbers on creation.
2. **Catalog (FIN-01)** `/settings/catalog` (`catalog.manage`): parts and fees with SKU, unit, price, optional cost,
   tax rate (one of the org's `taxRates`, or the default). The service-type dialog gains a tax rate select
   (`service_type.tax_rate_bps`, null = the org's default rate, the `taxRates` entry with `default: true`). A catalog
   search for the line pickers.
3. **Billing settings** `/settings/billing` (`billing.settings`): payment terms, quote validity, labor rate per hour,
   prefixes, reminders on/off, payment instructions. (The customers' default language belongs to the i18n slice.)
4. **Quotes (FIN-02):** `/quotes` list (status, customer, search, pagination and URL filters like `/jobs`),
   `/quotes/new`, `/quotes/[number]`; a reusable line editor component (catalog and service-type picker, free lines,
   quantity, unit, unit price, tax per line, document discount, live totals from the domain functions); customer,
   site, recipient contact, valid until (default from settings), customer-facing notes. Actions: send (email to the
   contact through the outbox with a link to `/portal/<slug>/quotes/<id>`; the page arrives in the later phase),
   record the customer's decision on their behalf (`decideQuote`, reused by the portal later): approval creates a New
   job (source `quote`, customer, site, service type, title, a description from the lines, SLA and checklist exactly
   like `createJob`) and sets `quote.job_id`; decline keeps a reason. Notify office roles with `quote_decided`
   (never the actor). Expire quotes past `valid_until` (worker, daily). Duplicate a quote. Download PDF via
   `renderQuotePdf` (build the view models in one server helper, e.g. `apps/web/src/server/documents.ts`, that the
   later phase and the documents slice can reuse). Job page: show the quote a job came from.
5. **Invoices (FIN-03, EXP-04):** `/invoices` list (status incl. overdue, customer, date range, search; a summary of
   outstanding and overdue), `/invoices/[id]` (drafts have no number). "Create invoice" from a completed job (button on
   the job page for office roles, and `/invoices/new?job=…`): lines prefilled from the service type (price, tax), labor
   from recorded work time entries × labor rate (decide rounding, e.g. to 0.25 h, and one line per technician or one
   total; document it), approved billable parts and expenses not yet billed on a non-void invoice (EXP-04: unit cost
   × (1 + markup), markup editable per line, `invoice_line.expense_request_id`, never billed twice), and the quote's
   lines instead of the service line when the job came from an approved quote. Blank invoices for a customer too.
   Draft editing with the same line editor; issue and send (number, issue date = today in the org's time zone, due
   date = issue + terms, email with a link to `/portal/<slug>/invoices/<id>`); void with reason; record a manual
   payment (`recordPayment`: amount ≤ balance, method, reference, paid at; partial payments; full → paid);
   `payment_received` notification to owners; `invoiced` job event when an invoice of the job is issued; Download PDF
   via `renderInvoicePdf`. Job page: a related invoices section (JOB-05). Customer page: a quotes and invoices
   section.
6. **Overdue and reminders (FIN-06):** worker, daily: sent invoices past due with a balance → overdue; reminders 3, 7
   and 14 days after the due date, one `invoice_reminder` row per stage (insert on conflict do nothing; only new rows
   email the bill-to contact; skip when reminders are off or there is no email). Email templates in
   `packages/email`: quote sent, invoice sent, payment receipt (to the customer), overdue reminder, and refine the
   `quote_decided` / `payment_received` copy in `notification.tsx`.
7. **Revenue on the dashboard (DSH-01/02, `dashboard.financial` only):** KPI tiles revenue invoiced (issued in the
   period, not void), revenue collected (payments in the period) and receivables (open balance now, overdue part),
   compared with the previous period like the others; a revenue trend chart; CSV export like the other reports; SQL
   aggregation on indexed columns (DSH-06). Keep the existing dashboard tests and specs passing.
8. **API (§17.2):** `GET/POST /quotes`, `GET/PATCH /quotes/{id}`, `POST /quotes/{id}/send`,
   `POST /quotes/{id}/decision`, `GET /quotes/{id}/pdf`, `GET/POST /invoices`, `GET/PATCH /invoices/{id}`,
   `POST /invoices/{id}/send`, `POST /invoices/{id}/void`, `GET/POST /invoices/{id}/payments`,
   `GET /invoices/{id}/pdf`, `GET /catalog-items`. Office roles (`billing.manage`); optimistic concurrency with
   `version` like jobs; idempotency keys on POST.
9. **Seed** (`seed/billing.ts`, offset 9): a catalog of 8–12 parts and fees per org (IDR for Acme Teknik); quotes in
   every status over the last ~3 months (approved ones linked to existing jobs only if that doesn't change existing
   job rows' random draws; otherwise leave `job_id` null and say so); invoices for most completed jobs of the past 180
   days (mostly paid, some sent, some overdue at different reminder stages, a few drafts, one void) with payments, so
   revenue and receivables look realistic. The demo portal customer (`DEMO_PORTAL_LOGINS` in `seed/portal.ts`) needs
   at least one sent quote and one unpaid invoice. Deterministic; never reorder existing draws.
10. **Tests:** domain and service unit tests (`memory-billing.ts`); DB integration tests (two concurrent issues never
    share a number; totals persisted; an expense is never billed twice; RLS); E2E `apps/web/e2e/billing.spec.ts`
    (quote with lines → send → record approval → the job exists; complete a job → invoice with labor and parts →
    send → record payment → paid; void; PDF responses are `application/pdf`; a technician gets 404 on `/invoices`),
    new pages in the a11y spec.
