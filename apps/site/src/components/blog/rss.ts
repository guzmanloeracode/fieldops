import { localePath, type Locale } from "@/i18n/locales";
import { messages } from "@/i18n/messages";
import { posts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/seo";

// RSS 2.0 feeds of the blog, one per language (/blog/rss.xml and /id/blog/rss.xml), rendered at build time.

function xml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function rssFeed(locale: Locale): string {
  const { title, description } = messages[locale].blog.rss;
  const blogUrl = absoluteUrl(localePath(locale, "/blog"));
  const self = absoluteUrl(localePath(locale, "/blog/rss.xml"));
  const items = posts.map((p) => {
    const url = absoluteUrl(localePath(locale, `/blog/${p.slug}`));
    return [
      "    <item>",
      `      <title>${xml(p.title[locale])}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate>`,
      `      <description>${xml(p.description[locale])}</description>`,
      "    </item>",
    ].join("\n");
  });
  const latest = posts[0]?.date ?? "2026-11-12";
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${xml(title)}</title>`,
    `    <link>${blogUrl}</link>`,
    `    <description>${xml(description)}</description>`,
    `    <language>${locale === "id" ? "id-ID" : "en-US"}</language>`,
    `    <lastBuildDate>${new Date(`${latest}T00:00:00Z`).toUTCString()}</lastBuildDate>`,
    `    <atom:link href="${self}" rel="self" type="application/rss+xml"/>`,
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

export function rssResponse(locale: Locale): Response {
  return new Response(rssFeed(locale), { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
