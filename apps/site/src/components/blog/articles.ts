import type { MDXContent } from "mdx/types";
import type { Locale } from "@/i18n/locales";
import outboxEn from "@content/blog/en/transactional-outbox-and-webhooks.mdx";
import dispatchEn from "@content/blog/en/dispatching-without-double-booking.mdx";
import slaEn from "@content/blog/en/sla-targets-for-small-service-teams.mdx";
import outboxId from "@content/blog/id/transactional-outbox-and-webhooks.mdx";
import dispatchId from "@content/blog/id/dispatching-without-double-booking.mdx";
import slaId from "@content/blog/id/sla-targets-for-small-service-teams.mdx";

// The compiled MDX body of every article, by slug and language. Static imports, so each article is compiled at build
// time and no MDX runtime reaches the browser. src/lib/blog.ts holds the matching index entries.
export const articles: Record<string, Record<Locale, MDXContent>> = {
  "transactional-outbox-and-webhooks": { en: outboxEn, id: outboxId },
  "dispatching-without-double-booking": { en: dispatchEn, id: dispatchId },
  "sla-targets-for-small-service-teams": { en: slaEn, id: slaId },
};
