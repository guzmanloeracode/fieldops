// Temporary: screenshots of Home for visual review (not committed).
import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "http://127.0.0.1:3301";
const out = "/tmp/claude-0/-root/852b5e09-bf37-4a04-a574-105b6b531121/scratchpad/home";
const which = process.argv[3] ?? "all";
const browser = await chromium.launch();
async function shot(name, { width, height, scheme, path = "/", reduced = false, full = true, wait = 600, clip }) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, reducedMotion: reduced ? "reduce" : "no-preference", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(base + path, { waitUntil: "load" });
  await page.waitForTimeout(wait);
  if (full) {
    // Walk down so lazy images load.
    for (let y = 0; y < 12000; y += 700) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(60); }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
  }
  await page.screenshot({ path: `${out}-${name}.png`, fullPage: full, clip });
  await ctx.close();
}
if (which === "all" || which === "full") {
  await shot("1440-light", { width: 1440, height: 900, scheme: "light", reduced: true });
  await shot("1440-dark", { width: 1440, height: 900, scheme: "dark", reduced: true });
  await shot("390-light", { width: 390, height: 844, scheme: "light", reduced: true });
  await shot("390-dark", { width: 390, height: 844, scheme: "dark", reduced: true });
}
if (which === "all" || which === "anim") {
  for (const [t, n] of [[3000, "a1"], [5200, "a2"], [7800, "a3"], [9800, "a4"]]) {
    await shot(`anim-${n}`, { width: 1440, height: 900, scheme: "light", full: false, wait: t + 1500 });
  }
  await shot("anim-390", { width: 390, height: 844, scheme: "dark", full: false, wait: 4500 });
}
if (which === "life") {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(base + "/", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const top = await page.locator("#lifecycle").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  for (const [i, dy] of [[1, 400], [2, 1500], [3, 2600]]) {
    await page.evaluate((y) => window.scrollTo(0, y), top + dy);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}-life-${i}.png` });
  }
  await ctx.close();
}
await browser.close();
