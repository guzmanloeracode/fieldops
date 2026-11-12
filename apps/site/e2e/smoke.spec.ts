import { expect, test } from "@playwright/test";

// The static export serves both languages, its 404 page and the files search engines read.
test("home pages answer in both languages", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.goto("/id");
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
});

test("unknown addresses get the 404 page", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

test("sitemap and robots", async ({ request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain('hreflang="id"');
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap:");
});
