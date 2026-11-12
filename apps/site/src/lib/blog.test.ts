import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { rssFeed } from "@/components/blog/rss";
import { formatDate, minutesFor, neighbors, posts } from "./blog";

const content = path.resolve(import.meta.dirname, "../../content/blog");

function words(mdx: string): number {
  const prose = mdx
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\]\([^)]*\)/g, "]");
  return prose.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

describe("blog index (SITE-01)", () => {
  it("has three articles, newest first, with unique slugs", () => {
    expect(posts).toHaveLength(3);
    expect(new Set(posts.map((p) => p.slug)).size).toBe(posts.length);
    const dates = posts.map((p) => p.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    for (const p of posts) expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("has both languages of every article, with reading times that match their length", () => {
    for (const p of posts) {
      for (const locale of ["en", "id"] as const) {
        const file = path.join(content, locale, `${p.slug}.mdx`);
        expect(existsSync(file), file).toBe(true);
        const n = words(readFileSync(file, "utf8"));
        expect(n, `${locale}/${p.slug} length`).toBeGreaterThanOrEqual(900);
        expect(p.readingMinutes[locale], `${locale}/${p.slug} reading time`).toBe(minutesFor(n));
      }
    }
  });

  it("keeps titles and descriptions within search result lengths", () => {
    for (const p of posts) {
      for (const locale of ["en", "id"] as const) {
        expect(`${p.title[locale]} · FieldOps`.length, p.title[locale]).toBeLessThanOrEqual(60);
        expect(p.description[locale].length, p.description[locale]).toBeLessThanOrEqual(160);
      }
    }
  });

  it("links each article to its neighbours", () => {
    expect(neighbors(posts[0]!.slug)).toEqual({ newer: undefined, older: posts[1] });
    expect(neighbors(posts[2]!.slug)).toEqual({ newer: posts[1], older: undefined });
  });

  it("formats dates in the page's language", () => {
    expect(formatDate("2026-11-12", "en")).toBe("November 12, 2026");
    expect(formatDate("2026-11-12", "id")).toBe("12 November 2026");
  });

  it("writes an RSS feed per language", () => {
    for (const locale of ["en", "id"] as const) {
      const xml = rssFeed(locale);
      expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
      expect(xml.match(/<item>/g)).toHaveLength(3);
      expect(xml).toContain(locale === "id" ? "/id/blog/rss.xml" : "/blog/rss.xml");
      expect(xml).not.toMatch(/&(?!amp;|lt;|gt;|quot;)/);
    }
  });
});
