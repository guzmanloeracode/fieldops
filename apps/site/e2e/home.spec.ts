import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import facts from "../src/generated/facts.json" with { type: "json" };
import { APP_URL, GITHUB_URL } from "../src/lib/site";

// Home (SITE-01, SITE-02): both languages, the hero's calls to action, the animated board and its reduced-motion
// still frame, real counts, structured data and accessibility in both themes.

// Strings only GSAP's own chunks contain (our wrappers mention ScrollTrigger as a property name).
const GSAP_MARKERS = ["GreenSock", "_gsap"];

async function jsBodies(page: Page): Promise<string[]> {
  const bodies: string[] = [];
  page.on("response", async (res) => {
    if (res.request().resourceType() !== "script") return;
    try {
      bodies.push(await res.text());
    } catch {
      // Navigations can cancel a body read; the next run will see it.
    }
  });
  return bodies;
}

for (const [locale, path, title] of [
  ["en", "/", "Field service software"],
  ["id", "/id", "Software layanan lapangan"],
] as const) {
  test(`renders Home in ${locale}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(title);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("[data-board]")).toBeVisible();
    await expect(page.locator("[data-board]")).toHaveAttribute("aria-hidden", "true");
    // The real counts from the repository are in the HTML before any script runs.
    for (const n of [facts.releaseCount, facts.adrCount, facts.e2eTests]) {
      await expect(page.locator(".sr-only", { hasText: new RegExp(`^${n}$`) }).first()).toBeAttached();
    }
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const graph = ld.map((s) => JSON.parse(s)).flatMap((d) => d["@graph"] ?? [d]);
    const app = graph.find((n) => n["@type"] === "SoftwareApplication");
    expect(app?.offers?.price).toBe("0");
    expect(app?.aggregateRating).toBeUndefined();
    expect(graph.map((n) => n["@type"])).toEqual(expect.arrayContaining(["Organization", "WebSite"]));
  });
}

test("hero calls to action point to the demo, the booking page and GitHub", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator("section", { has: page.locator("#hero-title") });
  await expect(hero.getByRole("link", { name: "Try the live demo" })).toHaveAttribute(
    "href",
    new URL("/", APP_URL).toString(),
  );
  await expect(hero.getByRole("link", { name: "Book a demo" })).toHaveAttribute("href", "/demo");
  await expect(hero.getByRole("link", { name: "View on GitHub" })).toHaveAttribute("href", GITHUB_URL);
  await page.goto("/id");
  const heroId = page.locator("section", { has: page.locator("#hero-title") });
  await expect(heroId.getByRole("link", { name: "Jadwalkan demo" })).toHaveAttribute("href", "/id/demo");
});

test("with reduced motion no GSAP loads and the still frame stays", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const bodies = await jsBodies(page);
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(2500);
  await page.mouse.wheel(0, 20000);
  await page.waitForTimeout(1500);
  for (const body of bodies)
    for (const m of GSAP_MARKERS) expect(body.includes(m), `GSAP marker ${m}`).toBe(false);
  // Still frame: the urgent job waits in the queue, no conflict, Tom's job en route, SLA at 48 minutes.
  await expect(page.locator('[data-scene="incoming"]')).toHaveCSS("opacity", "0");
  await expect(page.locator('[data-scene="chip-ok"]')).toHaveCSS("opacity", "1");
  await expect(page.locator('[data-scene="status-enRoute"]')).toHaveCSS("opacity", "1");
  await expect(page.locator('[data-scene="sla-minutes"]')).toHaveText("48");
  // The lifecycle story stays a plain list with its pictures inline.
  await expect(page.locator('[data-motion="off"]')).toBeAttached();
});

test("the board and the lifecycle story animate once the page is idle", async ({ page }) => {
  const bodies = await jsBodies(page);
  await page.goto("/");
  // The urgent job leaves the queue and lands on a lane.
  await expect
    .poll(
      async () =>
        Number(await page.locator('[data-scene="incoming"]').evaluate((el) => getComputedStyle(el).opacity)),
      {
        timeout: 15_000,
      },
    )
    .toBeGreaterThan(0.5);
  expect(bodies.some((b) => b.includes("_gsap"))).toBe(true);
  await page.locator("#lifecycle").scrollIntoViewIfNeeded();
  await expect(page.locator('[data-motion="on"]')).toBeAttached({ timeout: 10_000 });
});

for (const scheme of ["light", "dark"] as const) {
  test(`Home has no WCAG 2.2 AA violations (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    for (const path of ["/", "/id"]) {
      await page.goto(path);
      if (scheme === "dark") await expect(page.locator("html")).toHaveClass(/dark/);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
      ).toEqual([]);
    }
  });
}
