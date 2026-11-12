import type { Locale } from "@/i18n/locales";
import { formatDate, type BlogPost } from "@/lib/blog";

/** Date and reading time of an article, e.g. "12 November 2026 · 6 min read". */
export function PostMeta({
  post,
  locale,
  readingTime,
  byline,
}: {
  post: BlogPost;
  locale: Locale;
  readingTime: string;
  byline?: string;
}) {
  return (
    <p className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      {byline ? (
        <>
          <span>{byline}</span>
          <span aria-hidden>·</span>
        </>
      ) : null}
      <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
      <span aria-hidden>·</span>
      <span>{readingTime}</span>
    </p>
  );
}
