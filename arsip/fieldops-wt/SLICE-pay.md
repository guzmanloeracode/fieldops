# Slice: pay (phase 2, built on the merged phase-1 branch)

Scope: FIN-05 online payments and POR-04 for quotes and invoices (customers view and approve or decline quotes, view
and pay invoices, download their PDFs in the portal). PRD §8.8 FIN-05, §8.9 POR-04, §17.2 (`POST
/invoices/{id}/checkout`, internal `/api/webhooks/<provider>`), §22 (Stripe availability risk).

**Owner's decision (2026-11-10):** the demo runs on a simulated checkout until the owner provides Stripe test keys.

1. **Payment provider port** (core types + implementations in the web app or a small package): `stripe` when
   `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are set (Stripe Checkout Session in payment mode, amount = the
   invoice balance in minor units, currency, metadata `organization_id` + `invoice_id`, success and cancel URLs back to
   the portal invoice; webhook `checkout.session.completed` verified with the signing secret, then
   `recordPayment` with provider `stripe`, provider ref = the payment intent id, idempotent through the unique index);
   `simulated` when there are no Stripe keys and `DEMO_MODE=true` or `PAYMENTS_PROVIDER=simulated`: an in-app checkout
   page clearly labeled as a test payment (no card fields that look real; buttons "Pay (test)" and "Cancel"), which
   records the payment the same way the webhook does (provider `simulated`); `unavailable` otherwise (no Pay button;
   bank transfer instructions only). Reuse an open session until it expires (`invoice.checkout_*` columns).
2. **Staff:** "Copy payment link" on a sent or overdue invoice; the payment shows its provider.
3. **Portal (POR-04):** quotes list and page (`/portal/<slug>/quotes/<id>`: lines, totals, validity, Approve,
   Decline with a reason, PDF; marks `viewed_at`; approval through `decideQuote`), invoices list and page
   (`/portal/<slug>/invoices/<id>`: lines, totals, paid and balance, Pay now, PDF; marks `viewed_at`), links from the
   portal home and nav; scoped to the signed-in contact's customer (another customer's records answer 404). These
   are the links the billing emails already point to.
4. **Tests:** provider unit tests (Stripe webhook signature verification with a fixture payload and secret, no
   network), idempotency (the same event twice → one payment), E2E: portal customer approves a quote → job exists;
   pays an invoice through the simulated checkout → paid, owner notified; a11y for the new portal pages.
