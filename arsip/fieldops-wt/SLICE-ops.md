# Slice: ops (feat/04-ops, worktree /root/fieldops-wt/ops, DB fieldops_ops, port 3104)

Scope: JOB-13 recurring jobs, SLA-04 pause, NOT-04 daily owner digest. PRD §8.3 (JOB-13), §8.7 (SLA-04, NOT-04 and
the 0.3 as-built notes), §8.10 for the KPI definitions.

1. **Maintenance plans (JOB-13):** core domain for occurrence dates (`day|week|month|year` × count from `starts_on`;
   occurrence n = starts_on + n × interval with month-end clamping that never drifts, e.g. Jan 31 monthly → Feb 28/29,
   Mar 31; `ends_on` inclusive). Service: create, update, pause, resume, delete plans (`recurrences.manage`), preview
   the next N dates. Generator: for each active plan, create the jobs of every occurrence up to today + `lead_days`
   (source `recurring`, `recurrence_id`, `occurrence_date`, the preferred window from `window_start`/`window_minutes` in
   the org's time zone, service type, priority, checklist and SLA exactly like `createJob`, so reuse its internals),
   idempotent through the unique index, advancing `next_on`; decide whether a plan's lead technician is assigned or
   only suggested, and document it. Worker: daily; also generate right away when a plan is created or changed (the
   release E2E has no worker). UI: a "Maintenance plans" section on the customer page (list; create and edit dialog
   with the rule, site, equipment, service type, window, lead days, and a preview of the next 5 dates; pause and
   resume), a recurring badge on the job page and in the jobs list linking to the plan. API: `GET/POST /recurrences`,
   `GET/PATCH/DELETE /recurrences/{id}`.
2. **SLA-04:** putting a job on hold with reason `customer` pauses its resolution clock (`sla_paused_at`); leaving hold
   in any way (resume, reschedule, cancel, complete) ends the pause: shift `resolution_due_at` and
   `resolution_at_risk_at` by the paused span in the policy's time basis (business hours count business minutes) and
   add it to `sla_paused_minutes`. The monitor (`packages/db/src/repos/sla.ts` `advanceStates` and the memory twin)
   skips paused targets, so no at-risk or breached alerts while paused. Domain functions in `domain/sla.ts`, wiring in
   the hold and resume branches of the transitions in `packages/core/src/services/jobs.ts` (shared: the documents
   slice adds one line to the completion transition; keep to your branches). UI: the SLA badge shows "Paused" with a
   tooltip; the timeline mentions the pause and how long it lasted.
3. **NOT-04 daily digest:** a worker schedule every hour; for each organization whose local time is 07:00–07:59, for
   each owner (and admins who turned it on) with no `daily_digest` row for that local date: yesterday's KPIs computed
   in SQL (jobs created, completed, SLA compliance, first-visit completion, revenue invoiced and collected from the
   invoice and payment tables, which stay empty until the billing slice merges, so handle zero), overdue jobs (open,
   SLA breached), pending approvals; an email (new template in `packages/email`, table layout, links into the app),
   with the `daily_digest` row inserted in the same transaction. The `daily_digest` event is email-only: change
   `NOTIFICATION_DEFAULTS` in `packages/shared/src/constants.ts` so in-app can be null (the only constants change
   allowed; mention it in the report), default on for owners, offered only to owners and admins in
   `/notifications/preferences`. Demo mode captures it in the outbox like other emails.
4. **Seed** (`seed/recurrences.ts`, offset 11): one to three plans per commercial customer (quarterly AC service and
   the like) with their generated jobs. Your seed runs before billing and reports, which read `ctx.jobs`: if you add
   jobs, append them to `ctx.jobs` with numbers continuing the org counter (and update the counter), and keep the
   seed deterministic. A job on hold for the customer with a paused clock. A digest row for yesterday for owners.
5. **Tests:** recurrence math (month ends, leap years, ends_on), generator idempotency (integration: run twice → same
   jobs), pause math in calendar time and business hours, the monitor never alerting paused jobs (integration), the
   digest content and once-per-day (integration), E2E `apps/web/e2e/ops.spec.ts` (create a plan → jobs generated → the
   badge on the job; hold for the customer → the SLA shows paused → resume → the deadline moved), new UI in the a11y
   spec.
