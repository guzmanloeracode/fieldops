import type { Locale } from "@/i18n/locales";

// The blog's articles (SITE-01: MDX, three launch articles). Each article exists in both languages:
// content/blog/<locale>/<slug>.mdx. This list is the index the blog pages, sitemap and Open Graph images read.
export interface BlogPost {
  slug: string;
  /** ISO date of publication. */
  date: string;
  /** Minutes to read, per language. */
  readingMinutes: Record<Locale, number>;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
}

export const posts: BlogPost[] = [];

export function postBySlug(slug: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}
