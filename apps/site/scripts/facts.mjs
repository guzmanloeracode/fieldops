// Build-time facts about FieldOps, read from the repository (src/generated/facts.json): the releases in
// CHANGELOG.md for the changelog page, and counts the home page shows (releases, ADRs, end-to-end tests). Only real,
// countable things: the honesty rule (PRD §12) rules out invented metrics.
// In the Docker build the repository files are copied next to the site; if they're missing, an existing
// facts.json is kept.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const site = path.resolve(import.meta.dirname, "..");
const repo = path.resolve(site, "../..");
const out = path.join(site, "src/generated/facts.json");

function parseChangelog(md) {
  const releases = [];
  const parts = md.split(/^## /m).slice(1);
  for (const part of parts) {
    const [heading, ...body] = part.split("\n");
    const m = /^(\d+\.\d+\.\d+)(?: — (.+?))? \((\d{4}-\d{2}-\d{2})\)\s*$/.exec(heading.trim());
    if (!m) throw new Error(`Unexpected CHANGELOG heading: ${heading}`);
    releases.push({ version: m[1], title: m[2] ?? null, date: m[3], markdown: body.join("\n").trim() });
  }
  return releases;
}

function countTests(dir) {
  if (!existsSync(dir)) return 0;
  let n = 0;
  for (const f of readdirSync(dir, { recursive: true })) {
    if (!String(f).endsWith(".spec.ts")) continue;
    const src = readFileSync(path.join(dir, String(f)), "utf8");
    n += (src.match(/^\s*test\(/gm) ?? []).length;
  }
  return n;
}

const changelog = path.join(repo, "CHANGELOG.md");
if (!existsSync(changelog)) {
  if (existsSync(out)) process.exit(0);
  throw new Error("CHANGELOG.md not found and no facts.json to keep");
}

const releases = parseChangelog(readFileSync(changelog, "utf8"));
const facts = {
  appVersion: JSON.parse(readFileSync(path.join(repo, "apps/web/package.json"), "utf8")).version,
  releases,
  releaseCount: releases.length,
  adrCount: readdirSync(path.join(repo, "docs/adr")).filter((f) => /^\d{3}-.+\.md$/.test(f)).length,
  e2eTests: countTests(path.join(repo, "apps/web/e2e")),
  languages: 2,
};
mkdirSync(path.dirname(out), { recursive: true });
const next = JSON.stringify(facts, null, 2) + "\n";
if (!existsSync(out) || readFileSync(out, "utf8") !== next) writeFileSync(out, next);
