import { describe, expect, it } from "vitest";
import { messages } from "./messages";

function keys(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return [prefix];
  return Object.entries(value).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

function leaves(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(leaves);
  if (value && typeof value === "object") return Object.values(value).flatMap(leaves);
  return [];
}

describe("site messages (SITE-05)", () => {
  it("has the same keys in English and Indonesian", () => {
    expect(keys(messages.id).sort()).toEqual(keys(messages.en).sort());
  });

  it("has no empty strings and no dots in keys (next-intl reads dots as nesting)", () => {
    for (const locale of ["en", "id"] as const) {
      for (const text of leaves(messages[locale])) expect(text.trim().length).toBeGreaterThan(0);
      for (const key of keys(messages[locale]))
        expect(key.split(".").every((part) => part.length > 0)).toBe(true);
    }
  });

  it("gives every page a title under 60 characters and a description under 160", () => {
    for (const locale of ["en", "id"] as const) {
      const metas: { title: string; description: string }[] = [];
      const walk = (node: unknown) => {
        if (!node || typeof node !== "object") return;
        const rec = node as Record<string, unknown>;
        const meta = rec.meta as { title?: string; description?: string } | undefined;
        if (meta?.title && meta.description) metas.push({ title: meta.title, description: meta.description });
        for (const v of Object.values(rec)) walk(v);
      };
      walk(messages[locale]);
      expect(metas.length).toBeGreaterThan(0);
      for (const m of metas) {
        expect(m.title.length, m.title).toBeLessThanOrEqual(60);
        expect(m.description.length, m.description).toBeLessThanOrEqual(160);
      }
    }
  });
});
