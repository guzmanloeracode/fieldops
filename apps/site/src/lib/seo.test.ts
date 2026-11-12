import { describe, expect, it } from "vitest";
import { routeKeys, routes, trail } from "./routes";
import { absoluteUrl, routeMeta, routeMetadata } from "./seo";

describe("SEO metadata (SITE-04)", () => {
  it("has a title and description for every page in both languages", () => {
    for (const key of routeKeys) {
      for (const locale of ["en", "id"] as const) {
        const meta = routeMeta(locale, key);
        expect(meta.title.length, `${locale}:${key}`).toBeGreaterThan(0);
        expect(meta.description.length, `${locale}:${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("points canonical and hreflang URLs at the language's own path", () => {
    const md = routeMetadata("id", "pricing");
    expect(md.alternates?.canonical).toBe(absoluteUrl("/id/pricing"));
    expect(md.alternates?.languages).toMatchObject({
      en: absoluteUrl("/pricing"),
      id: absoluteUrl("/id/pricing"),
      "x-default": absoluteUrl("/pricing"),
    });
    expect(routeMetadata("en", "home").alternates?.canonical).toBe(absoluteUrl("/"));
  });

  it("builds breadcrumb trails from parents", () => {
    expect(trail("featuresDispatch")).toEqual(["features", "featuresDispatch"]);
    expect(trail("home")).toEqual([]);
    for (const key of routeKeys) expect(trail(key).at(-1) ?? "home").toBe(key);
    expect(new Set(routeKeys.map((k) => routes[k].path)).size).toBe(routeKeys.length);
  });
});
