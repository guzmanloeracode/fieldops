# Slice: home (SITE-01 Home, SITE-02 motion) — worktree /root/fieldops-wt/site-home, port 3301

Files: apps/site/src/views/home.tsx, src/components/home/**, src/motion/scenes/** (new), messages/{en,id}/home.json
(keep meta), e2e/home.spec.ts, e2e/budget.spec.ts.

- Hero: h1, lead, CTAs (Try the live demo → appUrl("/"), Book a demo → href(locale,"demo"), GitHub), a short honest
  line (open source MIT, self-host with Docker Compose, English and Bahasa Indonesia). A polished modern SaaS look
  built on the shared tokens.
- Animated dispatch board in the hero (HTML/SVG, not video): technician lanes over a day timeline, fictional sample
  job cards in the spirit of the demo seed, an unscheduled queue, cards sliding into lanes, a status chip advancing
  (scheduled → en route → in progress → completed), an SLA countdown, a conflict that resolves. The server renders a
  complete still frame (also the reduced-motion and no-JS view); the GSAP timeline loads via whenIdle + loadGsap,
  loops calmly, pauses off-screen or when the tab is hidden, never runs under prefers-reduced-motion. The board is
  aria-hidden with a visually hidden text summary; fixed aspect ratio, no layout shift.
- Job lifecycle scroll story: request → scheduled → on site → completed (checklist, photos, signature) → invoiced →
  paid, each with short copy and a visual (real Shot where it fits). ScrollTrigger (loadScrollTrigger via whenNear)
  pins/advances steps on desktop; small screens and reduced motion get a plain vertical list.
- Proof counters from src/lib/facts.ts (releaseCount, adrCount, e2eTests, 2 languages) with exact labels (e.g.
  "end-to-end tests run before every deploy"); animate with GSAP core when visible; static HTML holds final numbers.
- Feature grid linking the four feature pages; three use-case teasers linking the use-case pages; an open-source &
  self-hosted section (MIT, Docker Compose, OpenAPI, webhooks through Relay, MCP server) linking GitHub and API docs;
  final CTA band.
- JSON-LD on Home: Organization, WebSite, SoftwareApplication (BusinessApplication, operatingSystem Web, offers
  price 0 USD) — no ratings.
- e2e/home.spec.ts: both languages render; hero CTAs point to the right places; with reducedMotion "reduce" no GSAP
  chunk is requested and the still frame shows; axe light+dark.
- e2e/budget.spec.ts (SITE-08): via CDP Network events on Home, the gzip size (compute with zlib in the test;
  serve.mjs doesn't compress) of JS loaded before the load event < 170 KB, and all JS after idle + scrolling to the
  bottom < 230 KB; LCP < 2.0 s and CLS < 0.05 via PerformanceObserver (desktop, no throttling).
