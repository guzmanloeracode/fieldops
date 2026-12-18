# FieldOps Site 1.0 — shared rules for every slice

- Work ONLY in your worktree /root/fieldops-wt/site-<slice> on branch feat/site-<slice> (from main 36e4c1b).
  First: `cd /root/fieldops-wt/site-<slice> && flock /tmp/fieldops-heavy.lock pnpm install --offline`.
  Never touch /root/fieldops (main checkout) or other worktrees; never push, deploy, tag or change server config
  (nginx, DNS, /etc env). Commit to your branch in small conventional commits ending with
  "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>".
- Memory: ~2.3 GB free, no swap, production shares the box. Every `next build`, `next dev`, Playwright run,
  `pnpm add`, docker build and web dev server runs under `flock /tmp/fieldops-heavy.lock` and is stopped when done
  (kill by port PID, never `pkill -f`). No long-lived servers. Check site pages with
  `pnpm --filter @fieldops/site build`, then `node scripts/serve.mjs <your port>` (Playwright runs inside the flock).
  Ports: home 3301, pages 3302, blog 3303, backend 3304 (+ web dev 3104 on the dev DB fieldops-devdb :55432).
- Ownership: edit only the files your brief lists. Foundation files (apps/site/src/lib/{routes,seo,site,facts}.ts,
  src/i18n/*, src/components/shell/*, src/components/ui/*, existing route files under src/app, globals.css,
  next.config.ts, package.json, infra/*) stay unchanged unless your brief allows it; if you truly need a change,
  keep it minimal and name it in your report.
- Product rules: the honesty rule (PRD §12): no invented testimonials, logos, customers, metrics or statistics;
  sample scenarios labelled as samples; screenshots are real — use <Shot> with names from src/lib/shots.json.
  No portfolio / Upwork / showcase / case-study framing anywhere. Indonesian follows apps/web/messages/GLOSSARY.md
  (Anda, sentence case, natural Indonesian). Every visible string lives in messages/en and messages/id with
  identical keys and no dots in keys; page meta stays within the tested lengths.
- Performance: no NextIntlClientProvider; client components get their strings as props; GSAP only through
  src/motion/load.ts (lazy); postbuild keeps Home under 170 KB of JavaScript; images via <Shot> or with width/height.
- Accessibility (WCAG 2.2 AA): one h1 per page (PageHeader provides it on inner pages), landmarks, ordered
  headings, visible focus, keyboard reachable, 4.5:1 text contrast in light and dark, alt text, aria labels in both
  languages. Your e2e spec includes an axe check (@axe-core/playwright, tags wcag2a wcag2aa wcag21aa wcag22aa) of
  your pages in light and dark.
- Done means: prettier on touched files; `pnpm --filter @fieldops/site lint`, `typecheck` and `test` pass; a site
  build passes postbuild; your e2e specs pass against serve.mjs; you looked at screenshots of your pages (1440 and
  390 px wide, light and dark) by reading the PNGs and fixed what looked off. Report briefly: what you built, files
  touched outside your list, anything left or uncertain.
