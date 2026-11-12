// Real product screenshots for the site (the honesty rule, PRD §12: no mock-ups passed off as the product). Converts
// docs/screenshots/*.png (retaken from the live demo every release) to WebP at two widths in public/shots, and
// writes src/lib/shots.json with their sizes so <Shot> can reserve space (no layout shift, SITE-08).
//   pnpm --filter @fieldops/site shots
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const site = path.resolve(import.meta.dirname, "..");
const src = path.resolve(site, "../../docs/screenshots");
const out = path.join(site, "public/shots");
mkdirSync(out, { recursive: true });

const manifest = {};
for (const file of readdirSync(src)
  .filter((f) => f.endsWith(".png"))
  .sort()) {
  const name = file.replace(/\.png$/, "");
  const image = sharp(path.join(src, file));
  const { width, height } = await image.metadata();
  const portrait = height > width;
  // Desktop captures are 2880 px wide (2x); phone captures 1170 px.
  const widths = portrait ? [390, 585] : [960, 1440];
  for (const w of widths) {
    await sharp(path.join(src, file))
      .resize({ width: w })
      .webp({ quality: 80, effort: 6 })
      .toFile(path.join(out, `${name}-${w}.webp`));
  }
  manifest[name] = { width, height, widths };
}
writeFileSync(path.join(site, "src/lib/shots.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`shots: ${Object.keys(manifest).length} screenshots`);
