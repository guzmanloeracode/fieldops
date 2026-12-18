# Slice: i18n (feat/04-i18n, worktree /root/fieldops-wt/i18n, DB fieldops_i18n, port 3105)

Scope: SET-05, English and Bahasa Indonesia chosen per user (PRD §8.12; the app has been translation-ready since 0.1:
next-intl, `apps/web/messages/en/*.json`, `apps/web/src/i18n/request.ts`).

1. **Locale resolution:** in the app, `user.locale` (`en` | `id`); signed-out pages (landing, auth, demo inbox) a
   locale cookie, else `Accept-Language`, else `en`; the customer portal: the signed-in contact's customer `locale` ??
   the org's `settings.locale`, with a language switcher (cookie). `request.ts` loads `messages/<locale>/*.json` per
   namespace (keep the registered namespace list) and falls back to English per key when an Indonesian key is missing
   (deep merge), so a partly translated namespace never shows raw keys. `<html lang>` follows the locale.
2. **Indonesian translations** of every existing namespace (`apps/web/messages/id/*.json`): natural, professional
   Indonesian for a service business, not literal. Write a short glossary first (`apps/web/messages/GLOSSARY.md`) and
   follow it (e.g. technician → teknisi, customer → pelanggan, site → lokasi, schedule → jadwal, approval →
   persetujuan, quote → penawaran, invoice → faktur, payment → pembayaran; decide whether "job" becomes "pekerjaan" or
   stays "job"). ICU plurals where needed. For the 0.4 namespaces (`billing`, `reports`, `recurrences`, `assistant`)
   create `messages/id/<ns>.json` as `{}`: they get translated after the merge.
3. **A unit test** that `en` and `id` have the same keys for every namespace, with matching ICU arguments; an
   allowlist skips the four 0.4 namespaces (the main session removes it later).
4. **Hard-coded English:** move every user-facing string still in components into messages: nav labels
   (`components/app/nav.tsx`), `ROLE_LABELS` usage, status and priority labels, empty states, toasts, aria-labels,
   page `metadata` titles (`generateMetadata` with translations), validation messages shown to users. Sweep
   systematically (JSX text, string props such as `placeholder`, `aria-label`, `title`, `toast(...)`).
5. **Locale-aware formatting:** `apps/web/src/lib/format.ts` and friends (date-fns patterns with the `id` locale,
   24-hour times in Indonesian), numbers and money (`formatMoney` already takes a locale), relative times, chart
   labels. CSV exports keep stable English column keys (document it).
6. **Language settings:** a "Language" choice in the user menu (header) that switches and saves `user.locale` through a
   server action; "Customer language" in `/settings/organization` (org `settings.locale`, already in
   `OrganizationSettings`) for documents and emails to customers; "Language" on the customer form (`customer.locale`,
   empty = the organization's).
7. **Emails in the recipient's language:** staff notification and auth emails in the user's locale; portal sign-in and
   other customer emails in the customer's locale ?? the org's. Keep translations for the email package inside the
   email package (a dictionary per template); `packages/email` must not depend on next-intl.
8. **Seed:** Acme Teknik (the Indonesian, IDR org): its users' `locale = 'id'` except one English speaker, org
   `settings.locale = 'id'`. Acme Air stays English (the existing E2E specs sign in as Acme Air users and expect
   English). No new random draws in existing seed code.
9. **Tests:** E2E `apps/web/e2e/i18n.spec.ts` (switch to Bahasa Indonesia in the user menu → nav and a page in
   Indonesian, dates formatted in `id`; Siti, the Acme Teknik owner, sees Indonesian by default; the portal switcher);
   run a few key pages through axe in Indonesian too. All existing specs must keep passing in English.

Conflict note: the other slices edit the job page, the customer page, the dashboard, the app layout, the worker and
the email package at the same time. In those files keep your edits to string replacements; don't restructure.
