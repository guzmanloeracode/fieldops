import path from "node:path";
import { defineConfig } from "vitest/config";

// Unit tests for the site's pure modules (messages, routes, SEO helpers, content). Pages are covered by the
// Playwright specs in e2e/, which run against the built image.
export default defineConfig({
  resolve: {
    alias: {
      "@": path.join(import.meta.dirname, "src"),
      "@content": path.join(import.meta.dirname, "content"),
    },
  },
  test: { include: ["src/**/*.test.ts", "scripts/**/*.test.ts"], environment: "node" },
});
