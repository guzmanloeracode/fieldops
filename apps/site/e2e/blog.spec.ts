import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { posts } from "../src/lib/blog";

// Read like src/lib/facts.ts does, without a JSON import (Playwright loads specs as plain ESM).
const { releases } = JSON.parse(
  readFileSync(path.join(import.meta.dirname, "../src/generated/facts.json"), "utf8"),
) as { releases: { version: string }[] };

// Blog and changelog (SITE-01, SITE-04, SITE-07): the index, every article in both languages, their structured data,
// Open Graph images and language alternates, the RSS feeds and the changelog's anchors.

const LOCALES = [
  { locale: "en", prefix: "" },
  { locale: "id", prefix: "/id" },
] as const;

/** Absolute URLs in the page point at the production domain; check them against the server under test. */
function localPath(url: string): string {
  const u = new URL(url);
  return u.pathname + u.search;
}

async function jsonLd(page: Page, type: string): Promise<Record<string, unknown>> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const found = blocks.map((b) => JSON.parse(b) as Record<string, unknown>).find((d) => d["@type"] === type);
  expect(found, `${type} JSON-LD`).toBeTruthy();
  return found!;
}

async function axe(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
  ).toEqual([]);
}

for (const { locale, prefix } of LOCALES) {
  test(`blog index lists every article (${locale})`, async ({ page }) => {
    await page.goto(`${prefix}/blog`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const cards = page.locator("main article");
    await expect(cards).toHaveCount(posts.length);
    for (const p of posts) {
      await expect(page.getByRole("link", { name: p.title[locale], exact: true })).toHaveAttribute(
        "href",
        `${prefix}/blog/${p.slug}`,
      );
    }
    await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute(
      "href",
      `${prefix}/blog/rss.xml`,
    );
  });

  test(`articles render with structured data, images and alternates (${locale})`, async ({
    page,
    request,
  }) => {
    for (const p of posts) {
      const res = await page.goto(`${prefix}/blog/${p.slug}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.title[locale]);
      await expect(page.locator("main h2").first()).toBeVisible();
      const ld = await jsonLd(page, "BlogPosting");
      expect(ld.headline).toBe(p.title[locale]);
      expect(ld.datePublished).toBe(p.date);
      expect(ld.inLanguage).toBe(locale === "id" ? "id-ID" : "en-US");
      expect((ld.author as { name: string }).name).toBe("Ahmad Izzat Maulana");
      await jsonLd(page, "BreadcrumbList");

      const og = await page.locator('meta[property="og:image"]').getAttribute("content");
      expect(og).toContain(`/og/${locale}-post-${p.slug}.png`);
      const image = await request.get(localPath(og!));
      expect(image.ok()).toBe(true);
      expect(image.headers()["content-type"]).toContain("image/png");
      await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");

      for (const [lang, path] of [
        ["en", `/blog/${p.slug}`],
        ["id", `/id/blog/${p.slug}`],
      ] as const) {
        const alt = await page.locator(`link[rel="alternate"][hreflang="${lang}"]`).getAttribute("href");
        expect(localPath(alt!)).toBe(path);
      }
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(localPath(canonical!)).toBe(`${prefix}/blog/${p.slug}`);
      // Screenshots in the article are real and load.
      for (const img of await page.locator("main figure img").all()) {
        await img.scrollIntoViewIfNeeded();
        await expect
          .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
          .toBe(true);
      }
    }
  });

  test(`the RSS feed lists every article (${locale})`, async ({ page, request }) => {
    const res = await request.get(`${prefix}/blog/rss.xml`);
    expect(res.ok()).toBe(true);
    const xml = await res.text();
    await page.goto(`${prefix}/blog`);
    const parsed = await page.evaluate((text) => {
      const doc = new DOMParser().parseFromString(text, "application/xml");
      return {
        error: doc.getElementsByTagName("parsererror").length > 0,
        items: [...doc.getElementsByTagName("item")].map(
          (i) => i.getElementsByTagName("link")[0]?.textContent ?? "",
        ),
        language: doc.getElementsByTagName("language")[0]?.textContent,
      };
    }, xml);
    expect(parsed.error).toBe(false);
    expect(parsed.items).toHaveLength(posts.length);
    expect(parsed.items.map((l) => localPath(l))).toEqual(posts.map((p) => `${prefix}/blog/${p.slug}`));
    expect(parsed.language).toBe(locale === "id" ? "id-ID" : "en-US");
  });

  test(`changelog shows every release with anchors (${locale})`, async ({ page }) => {
    await page.goto(`${prefix}/changelog`);
    const latest = releases[0]!;
    const first = page.locator("#releases > li").first();
    await expect(first).toHaveId(`v${latest.version.replace(/\./g, "-")}`);
    await expect(first.getByRole("heading", { level: 2 })).toContainText(latest.version);
    await expect(page.locator("#releases > li")).toHaveCount(releases.length);
    const nav = page.getByRole("navigation", { name: locale === "id" ? "Versi" : "Versions" });
    const oldest = releases.at(-1)!;
    await nav.getByRole("link", { name: oldest.version, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#v${oldest.version.replace(/\./g, "-")}$`));
    await expect(page.locator(`#v${oldest.version.replace(/\./g, "-")}`)).toBeInViewport();
    await expect(first.getByRole("link", { name: new RegExp(latest.version) })).toHaveAttribute(
      "href",
      `https://github.com/guzmanloeracode/fieldops/releases/tag/v${latest.version}`,
    );
    if (locale === "id")
      await expect(page.getByText("Catatan rilis ditulis dalam bahasa Inggris.")).toBeVisible();
  });

  test(`blog pages are in the sitemap (${locale})`, async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const p of posts) expect(sitemap).toContain(`${prefix}/blog/${p.slug}</loc>`);
  });
}

const AXE_PAGES = [
  "/blog",
  `/blog/${posts[0]!.slug}`,
  `/id/blog/${posts[2]!.slug}`,
  "/changelog",
  "/id/changelog",
];

for (const scheme of ["light", "dark"] as const) {
  for (const path of AXE_PAGES) {
    test(`${path} passes axe (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      await expect(page.locator("html")).toHaveClass(scheme === "dark" ? /dark/ : /^(?!.*dark)/);
      await axe(page);
    });
  }
}
