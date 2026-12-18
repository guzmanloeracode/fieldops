# Slice: documents (feat/04-documents, worktree /root/fieldops-wt/documents, DB fieldops_documents, port 3102)

Scope: FIN-04 branded PDFs, AI-03 service report writer, the report part of POR-04 (customers download their
reports in the portal) and the "Job completed → customer (with report)" email of the §8.7 matrix. PRD §8.8 FIN-04,
§9.4, §9.1, §9.7, §8.9 (as built 0.3), §8.7.

1. **Branded PDFs** (`packages/documents`): replace the placeholder renderers. Letterhead (logo if any; `org.logo` is
   unused today, so draw a monogram in the brand color when it's null), brand color accents, the organization's
   address and contact, document title and number, parties (bill-to or customer, site), dates, a line table
   (description, quantity and unit, unit price, tax %, amount), totals (subtotal, discount, tax, total; invoices also
   paid and balance due, a PAID stamp when paid, a VOID mark when void), notes, payment instructions. Service report:
   job number and title, customer and site, completion date, technicians, work performed, findings, recommendations,
   next service date, checklist results, parts used, before/after photo grid, signature. Labels in English and Bahasa
   Indonesia from the document's `locale` (a small dictionary inside the package); money formatted like
   `formatMoney` (IDR without decimals); dates in the document's language. Embed an OFL font that covers Latin (e.g.
   Inter or Noto Sans TTF, regular + bold only, committed in the package). Long tables break across pages with a
   repeated header; "Page 1 of 2" footers. You may adjust the view-model types in `types.ts` (the billing slice only
   builds them; keep field names stable or tell me). Vitest unit tests: every renderer returns a valid PDF in en and
   id, long tables paginate, optional fields can be missing. Keep a render well under a second and memory modest (the
   web container has 512 MB).
2. **Report model (AI-03)** in `packages/ai` (new file, exported from the index): `ReportModel` port with Claude
   (structured output from a shared Zod schema, effort `medium`, `claude-opus-5-5` overridable with
   `AI_MODEL_REPORT`), the fixture and unavailable, like intake. Input: checklist results and readings, the customer-
   visible notes (decide whether internal notes may be used as context with an instruction never to quote them;
   default to customer-visible only), parts used, up to 4 before/after photos (downsized). Output: work performed,
   findings, recommendations, suggested next service date, in the customer's language (`customer.locale` ?? org
   `settings.locale`).
3. **Report flow:** when a job is completed, create its `service_report` (draft; `ai_status` pending when AI is on and
   allowed, otherwise skipped with a deterministic draft prefilled from the checklist and notes). Hook into the
   completion transition with ONE call (`packages/core/src/services/jobs.ts` is shared: the ops slice changes the
   on-hold transitions there). Decide what reopening and completing again does to a sent report. The worker claims
   pending reports like portal AI drafts (`drafting` claim, stuck release), drafts them and marks drafted or failed;
   every call logs `ai_interaction` (feature `report`) and counts against the quota. Because the release E2E has no
   worker, also offer a synchronous "Draft with AI" / "Regenerate" action (rate-limited like intake).
4. **UI** on the job page (`reports.write`: office or an assigned technician; phone-first): a "Service report"
   section with status, the AI label, editable fields, Regenerate, Preview PDF, Send to customer (pick a contact
   email; renders the PDF; emails the customer a link to download it: the link must work without a portal sign-in,
   so use an HMAC-signed, expiring link, about 30 days, decide the route and document it; record the `report_sent` job
   event, `sent_at`, `sent_to`), Download PDF. Record accepted versus edited like intake.
5. **API:** `GET/PATCH /jobs/{id}/report`, `POST /jobs/{id}/report-draft` (§17.2), `POST /jobs/{id}/report/send`,
   `GET /jobs/{id}/report/pdf`.
6. **Portal (POR-04, reports):** on the portal job page (`apps/web/src/app/portal/[slug]/(signed-in)/…`), a "Service
   report" card with Download PDF for sent reports, scoped to the signed-in contact's customer.
7. **Email:** a "Job completed" email to the customer with the report link, in the customer's language (a small
   en/id dictionary in the template; `packages/email` must not depend on next-intl).
8. **Seed** (`seed/reports.ts`, offset 10): reports for completed jobs of the last ~60 days, mostly sent (AI-drafted,
   some edited), a few drafts; deterministic text built from the checklist and service type (no model calls);
   Indonesian for Acme Teknik.
9. **Tests:** core unit tests (flow, permissions: technicians only on assigned jobs, quota), DB integration tests
   (claiming, one report per job), `packages/ai` tests for the fixture, prompt and schema, E2E
   `apps/web/e2e/reports.spec.ts` (complete a job → report draft → edit → send → the email shows in the demo outbox
   → the PDF downloads; the portal customer downloads the report), new pages in the a11y spec.
