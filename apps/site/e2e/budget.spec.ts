import { expect, test } from "@playwright/test";
import { gzipSync } from "node:zlib";

// SITE-08 on Home: JavaScript needed to render and hydrate stays under 170 KB gzipped; with GSAP and its scenes
// (loaded when idle or near a scroll scene) everything stays under 230 KB. Sizes are gzip of each script body, so
// the check doesn't depend on whether the server in front compresses. LCP and CLS are measured on desktop without
// throttling; Lighthouse with mobile throttling runs separately.

const INITIAL_KB = 170;
const TOTAL_KB = 230;

test("Home stays within its JavaScript budget, LCP and CLS", async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Page.enable");
  let loaded = false;
  const scripts = new Map<string, { url: string; beforeLoad: boolean }>();
  cdp.on("Page.loadEventFired", () => {
    loaded = true;
  });
  cdp.on("Network.responseReceived", (e) => {
    if (e.type === "Script") scripts.set(e.requestId, { url: e.response.url, beforeLoad: !loaded });
  });
  const finished = new Set<string>();
  cdp.on("Network.loadingFinished", (e) => finished.add(e.requestId));

  await page.goto("/", { waitUntil: "load" });
  const vitals = page.evaluate(
    () =>
      new Promise<{ lcp: number; cls: number }>((resolve) => {
        let lcp = 0;
        let cls = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) lcp = e.startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as (PerformanceEntry & {
            value: number;
            hadRecentInput: boolean;
          })[]) {
            if (!e.hadRecentInput) cls += e.value;
          }
        }).observe({ type: "layout-shift", buffered: true });
        // Long enough for GSAP to load and the board's first loop to move cards around.
        setTimeout(() => resolve({ lcp, cls }), 6000);
      }),
  );
  const { lcp, cls } = await vitals;

  // Scroll through the page so every lazily loaded scene comes in.
  for (let i = 0; i < 30; i++) {
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(2000);

  let initial = 0;
  let total = 0;
  const rows: string[] = [];
  for (const [id, s] of scripts) {
    if (!finished.has(id)) continue;
    const { body, base64Encoded } = await cdp.send("Network.getResponseBody", { requestId: id });
    const size = gzipSync(Buffer.from(body, base64Encoded ? "base64" : "utf8"), { level: 9 }).length;
    total += size;
    if (s.beforeLoad) initial += size;
    rows.push(
      `${(size / 1024).toFixed(1).padStart(6)} KB ${s.beforeLoad ? "initial" : "lazy   "} ${s.url.split("/").pop()}`,
    );
  }
  console.log(rows.join("\n"));
  console.log(
    `initial ${(initial / 1024).toFixed(1)} KB, total ${(total / 1024).toFixed(1)} KB, LCP ${lcp.toFixed(0)} ms, CLS ${cls.toFixed(4)}`,
  );
  expect(initial / 1024).toBeLessThan(INITIAL_KB);
  expect(total / 1024).toBeLessThan(TOTAL_KB);
  expect(lcp).toBeLessThan(2000);
  expect(cls).toBeLessThan(0.05);
});
