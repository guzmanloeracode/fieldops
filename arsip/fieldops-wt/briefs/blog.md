# Slice: blog — worktree /root/fieldops-wt/site-blog, port 3303

Blog (MDX, three launch articles) and Changelog.
Files: apps/site/src/views/{blog,changelog}.tsx, src/views/blog-post.tsx (new), new routes
src/app/(en)/blog/[slug]/page.tsx and src/app/(id)/id/blog/[slug]/page.tsx (generateStaticParams from posts,
dynamicParams = false, metadata via pageMetadata type "article" with publishedTime and image
ogImagePath(locale, `post-${slug}`)), RSS route handlers for /blog/rss.xml and /id/blog/rss.xml (force-static),
content/blog/{en,id}/*.mdx, src/lib/blog.ts (fill posts), src/components/mdx.tsx, src/components/blog/** (new),
messages/{en,id}/{blog,changelog}.json, e2e/blog.spec.ts.
Allowed foundation edits: apps/site/package.json deps (remark-gfm, a server-side markdown renderer for the
changelog, @tailwindcss/typography) and one @plugin line in globals.css; next.config.ts only if MDX plugins need it
(Turbopack wants plugin names as strings). No client JavaScript for articles or the changelog.

- Three genuinely useful articles (~900–1400 words each) in English and natural Indonesian, product-centric not
  salesy, no invented numbers (cite real public sources with links, or use none), author "Ahmad Izzat Maulana",
  dates within 2026-11-05…2026-11-12. Topics: (1) setting response and resolution SLA targets for a small service
  team (business hours, pausing the clock while waiting on the customer, at-risk alerts — and how FieldOps does it);
  (2) dispatching without double-booking (conflict types, working hours, travel buffers, the board);
  (3) engineering: why FieldOps writes every event to a transactional outbox and delivers webhooks through Relay
  (signatures, retries, idempotency) — link the Relay repo and the ADRs on GitHub. Articles may embed <Shot> and
  simple callouts. Facts about FieldOps must match CHANGELOG.md, README.md, docs/PRD.md "As built" notes, docs/adr.
- Blog index: cards with title, description, locale-formatted date, reading time. Article page: header, breadcrumbs
  (Blog → title via Breadcrumbs `current`), good body typography in light and dark, JSON-LD BlogPosting (headline,
  description, datePublished, author Person, inLanguage, mainEntityOfPage, image), language alternates,
  previous/next links, CTA band at the end.
- Changelog: every release from src/lib/facts.ts rendered from its markdown (links, bold, code, lists) with
  version, title, date, an anchor per version and a link to its GitHub release
  (https://github.com/guzmanloeracode/fieldops/releases/tag/vX.Y.Z); on /id a short note that release notes are
  written in English.
- Verify posts appear in sitemap.xml and get OG images (wired through `posts`).
- e2e/blog.spec.ts: index lists 3 articles per language; each article renders with BlogPosting JSON-LD, a loading
  og:image and hreflang alternates; changelog shows the latest version from facts with working anchors; both RSS
  feeds parse as XML with 3 items; axe light+dark.
