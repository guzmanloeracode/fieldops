// Checks the static export after `next build` and stamps it:
// - out/version.json with the site version and commit (release.sh waits for the new commit);
// - the files nginx relies on exist (both languages, 404.html, sitemap.xml, robots.txt, Open Graph images);
// - SITE-08's JavaScript budget: under 170 KB gzipped on Home (every script the page loads).
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const out = path.resolve(import.meta.dirname, "../out");
const BUDGET_KB = 170;
const fail = (msg) => {
  console.error(`postbuild: ${msg}`);
  process.exit(1);
};

const pkg = JSON.parse(readFileSync(path.resolve(import.meta.dirname, "../package.json"), "utf8"));
writeFileSync(
  path.join(out, "version.json"),
  JSON.stringify({
    version: process.env.NEXT_PUBLIC_SITE_VERSION || pkg.version,
    commit: process.env.NEXT_PUBLIC_SITE_COMMIT || "local",
  }) + "\n",
);

for (const f of [
  "index.html",
  "id.html",
  "pricing.html",
  "id/pricing.html",
  "404.html",
  "sitemap.xml",
  "robots.txt",
  "og/en-home.png",
  "og/id-pricing.png",
]) {
  if (!existsSync(path.join(out, f))) fail(`missing out/${f}`);
}

export function homeScripts(html) {
  return [...html.matchAll(/<script(?![^>]*noModule)[^>]+src="([^"]+\.js)"[^>]*>/g)].map((m) => m[1]);
}

const html = readFileSync(path.join(out, "index.html"), "utf8");
let total = 0;
const rows = [];
for (const src of new Set(homeScripts(html))) {
  const file = path.join(out, src.replace(/^\//, ""));
  if (!existsSync(file) || !statSync(file).isFile()) fail(`Home loads ${src}, which isn't in the export`);
  const gz = gzipSync(readFileSync(file), { level: 9 }).length;
  total += gz;
  rows.push([src.split("/").pop(), (gz / 1024).toFixed(1)]);
}
// Inline scripts (the RSC payload and the theme script) count too.
for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g))
  total += gzipSync(m[1]).length;
const kb = total / 1024;
if (process.env.BUDGET_VERBOSE) for (const [f, k] of rows) console.log(`  ${k.padStart(6)} KB  ${f}`);
console.log(`postbuild: Home JavaScript ${kb.toFixed(1)} KB gzipped (budget ${BUDGET_KB} KB)`);
if (kb > BUDGET_KB) fail(`Home JavaScript is over budget: ${kb.toFixed(1)} KB > ${BUDGET_KB} KB`);
