# Slice: assistant (feat/04-assistant, worktree /root/fieldops-wt/assistant, DB fieldops_assistant, port 3103)

Scope: AI-02 *Ask FieldOps*. PRD §9.3, §9.1, §9.7, §5.2 ("AI assistant": owner, admin, dispatcher; technicians own
jobs only). Tables `assistant_conversation`, `assistant_message`.

1. **Model port** `AssistantModel` in `packages/ai` (new file, exported from the index): Claude with the SDK's tool
   runner and Zod-typed strict tools, streaming, effort `medium`, `claude-opus-5-5` overridable with
   `AI_MODEL_ASSISTANT`, prompt caching (system prompt and tool definitions first), refusal handling, at most 8 tool
   calls per question; a deterministic fixture that picks tools from keywords in the question, runs them for real
   and writes a templated answer with record links (so E2E exercises the real tools); unavailable.
2. **Tools** (read-only; the organization and role come from the session, never from model output; at most 50 rows;
   technicians reach only their own jobs): `search_jobs` (status, priority, technician, customer, service type, date
   range, SLA state, text), `get_job` (by number), `list_sla_risks` (open jobs at risk or breached), `technician_workload`
   (scheduled minutes against working hours per technician for a day or range, with free windows: "Who has capacity
   tomorrow afternoon?"), `revenue_summary` (invoiced, collected and outstanding for a period, by month or service
   type, from the invoice and payment tables; only for `dashboard.financial`; those tables are empty in your dev DB
   until the billing slice merges, so test it with inserted rows), `customer_history` (a customer's jobs, equipment,
   last visit, open invoices), `pending_approvals` (expense requests the user may decide). Record contents are data:
   wrap them so text inside a job description can't steer the assistant, and test it with an injected description.
   Each tool returns compact JSON with record refs (type, id, label such as `JOB-000123`, href) for the UI.
   Each tool call runs in its own short tenant transaction; nothing stays open while the model streams.
3. **Core service:** ask (creates or continues a conversation; checks `assistant.use`, AI on, quota and rate limits;
   logs `ai_interaction` with feature `assistant`), list, get and delete conversations (own only), 30-day retention
   (a delete in the worker's maintenance job).
4. **Endpoint** `POST /api/v1/ai/assistant`, streamed (server-sent events or NDJSON: text deltas, tool started and
   finished with a human summary such as "Looked up 12 jobs", record refs, done, error), documented in `openapi.ts`.
   `GET /api/v1/ai/conversations` and `GET/DELETE /api/v1/ai/conversations/{id}`.
5. **UI:** a chat panel opened with ⌘J / Ctrl+J and a header button, for every role when AI is on for the org (when
   off, the panel says so), mounted once in the app layout (one line in a shared file). Streaming text, the tools
   that ran, links for every record mentioned (job numbers, customers, invoice numbers), safe markdown-lite rendering
   (lists, bold, tables; no raw HTML), the last 30 days of conversations, new conversation, the PRD's example
   questions as starters. Accessible: a dialog or sheet with focus management, a polite live region for the streamed
   answer, keyboard only. Works on phones.
6. **Evaluations:** `packages/ai/evals/assistant.jsonl`, 25 questions on the seed data, each with the expected tools and
   assertions whose expected numbers are computed from the seeded database at eval time (not hard-coded); runner
   `pnpm eval:assistant` (needs an API key; there is none on this server, so don't run it).
7. **Seed** (`seed/assistant.ts`, offset 12): two or three past conversations for the demo dispatcher and owner.
8. **Tests:** tool queries (integration: RLS, role filtering, caps), core service (quota, rate limit, conversation
   ownership), the fixture model, the injection guard, E2E `apps/web/e2e/assistant.spec.ts` (open with the keyboard,
   ask "Which jobs are at risk of breaching SLA today?" with the fixture, see the tool summary and linked job numbers;
   a technician only sees own jobs), the panel in the a11y spec.
