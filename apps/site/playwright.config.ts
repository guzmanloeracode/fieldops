import { defineConfig, devices } from "@playwright/test";
import { tmpdir } from "node:os";
import path from "node:path";

// The site's journeys, accessibility and performance checks. infra/deploy/e2e.sh runs them against the built site
// image (nginx, as in production); locally against `pnpm dev` on :3300 or any URL in PLAYWRIGHT_BASE_URL.
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3300";

export default defineConfig({
  testDir: "./e2e",
  outputDir: path.join(tmpdir(), "fieldops-site-e2e", "test-results"),
  fullyParallel: true,
  retries: 0,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    colorScheme: "light",
    locale: "en-US",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
