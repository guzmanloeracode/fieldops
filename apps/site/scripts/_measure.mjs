import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", deviceScaleFactor: 2 });
await page.goto("http://127.0.0.1:3301/");
await page.waitForTimeout(800);
const out = await page.evaluate(() => {
  const m = (sel) => {
    const el = document.querySelector(sel);
    const r = document.createRange();
    r.selectNodeContents(el);
    const cs = getComputedStyle(el);
    let t = el, transforms = [];
    while (t) { const s = getComputedStyle(t); if (s.transform !== "none" || s.zoom !== "1" || s.scale !== "none") transforms.push(`${t.tagName}.${String(t.className).slice(0,40)} transform=${s.transform} zoom=${s.zoom} scale=${s.scale}`); t = t.parentElement; }
    return { text: el.textContent, width: r.getBoundingClientRect().width, height: r.getBoundingClientRect().height, font: cs.fontFamily.slice(0, 50), size: cs.fontSize, transforms };
  };
  return { lane: m('[data-scene="active-job"] p'), queue: m('[data-scene="queue-card"] p') };
});
console.log(JSON.stringify(out, null, 1));
await page.locator("[data-board]").screenshot({ path: "/tmp/claude-0/-root/852b5e09-bf37-4a04-a574-105b6b531121/scratchpad/board2x.png" });
await browser.close();
