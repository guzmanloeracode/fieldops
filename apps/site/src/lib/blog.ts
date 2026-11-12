import type { Locale } from "@/i18n/locales";

// The blog's articles (SITE-01: MDX, three launch articles). Each article exists in both languages:
// content/blog/<locale>/<slug>.mdx, registered in src/components/blog/articles.ts. This list is the index the blog
// pages, RSS feeds, sitemap and Open Graph images read, newest first. blog.test.ts checks that every entry has its
// two MDX files and that the reading times match their length.
export interface BlogPost {
  slug: string;
  /** ISO date of publication. */
  date: string;
  /** Minutes to read, per language. */
  readingMinutes: Record<Locale, number>;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
}

export const BLOG_AUTHOR = "Ahmad Izzat Maulana";

export const posts: BlogPost[] = [
  {
    slug: "transactional-outbox-and-webhooks",
    date: "2026-11-12",
    readingMinutes: { en: 5, id: 5 },
    title: {
      en: "Why every FieldOps event goes through an outbox",
      id: "Mengapa setiap peristiwa FieldOps lewat outbox",
    },
    description: {
      en: "How FieldOps turns database changes into signed webhooks without losing or inventing events: an outbox, database triggers and Relay.",
      id: "Cara FieldOps mengubah perubahan data menjadi webhook bertanda tangan tanpa peristiwa hilang atau palsu: outbox, trigger database, dan Relay.",
    },
  },
  {
    slug: "dispatching-without-double-booking",
    date: "2026-11-09",
    readingMinutes: { en: 5, id: 5 },
    title: {
      en: "Dispatching without double-booking",
      id: "Menugaskan teknisi tanpa jadwal ganda",
    },
    description: {
      en: "Four kinds of scheduling conflict, how to catch them before a technician is sent, and when it's right to override the warning.",
      id: "Empat jenis bentrok jadwal, cara menangkapnya sebelum teknisi berangkat, dan kapan peringatan boleh diabaikan dengan alasan.",
    },
  },
  {
    slug: "sla-targets-for-small-service-teams",
    date: "2026-11-06",
    readingMinutes: { en: 6, id: 5 },
    title: {
      en: "Setting SLA targets for a small service team",
      id: "Menetapkan target SLA untuk tim servis kecil",
    },
    description: {
      en: "Response and resolution targets your team can keep: choosing the clock, pausing it fairly and warning people before a breach.",
      id: "Target respons dan penyelesaian yang sanggup dipenuhi tim Anda: memilih jam hitung, menjedanya dengan adil, dan memberi peringatan dini.",
    },
  },
];

export function postBySlug(slug: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}

/** The article published before and after `slug` (posts are newest first). */
export function neighbors(slug: string): { newer?: BlogPost; older?: BlogPost } {
  const i = posts.findIndex((p) => p.slug === slug);
  return { newer: i > 0 ? posts[i - 1] : undefined, older: i >= 0 ? posts[i + 1] : undefined };
}

/** Reading time at about 200 words a minute, at least one minute. */
export function minutesFor(words: number): number {
  return Math.max(1, Math.round(words / 200));
}

/** "12 November 2026" / "12 November 2026" in the page's language. Dates are calendar days, read in UTC. */
export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}
