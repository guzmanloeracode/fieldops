import { describe, expect, it } from "vitest";
import { isBotUserAgent, normalizeSitePath, parseSiteInquiry, referrerHost } from "./site";

// SITE-06 and SITE-10: what the contact form accepts, and what a page view keeps.

const valid = {
  kind: "contact",
  name: "Rina Wijaya",
  email: " Rina@Example.com ",
  company: "",
  team_size: "6-15",
  topic: "self_hosting",
  message: "Can FieldOps run on a 2 GB server?",
  locale: "id",
  website: "",
  elapsed_ms: "8200",
};

describe("contact form (SITE-06)", () => {
  it("accepts a contact message and normalizes it", () => {
    const r = parseSiteInquiry(valid);
    expect(r).toMatchObject({
      ok: true,
      honeypot: false,
      tooFast: false,
      draft: { kind: "contact", email: "rina@example.com", company: null, teamSize: "6-15", locale: "id" },
    });
  });

  it("stores a waitlist topic as a waitlist entry and lets it skip the message", () => {
    const r = parseSiteInquiry({ ...valid, topic: "waitlist", message: "" });
    expect(r.ok && r.draft.kind).toBe("waitlist");
  });

  it("lets a demo request leave the message empty but checks its topic list", () => {
    expect(parseSiteInquiry({ ...valid, kind: "demo", topic: "dispatch", message: "" }).ok).toBe(true);
    const r = parseSiteInquiry({ ...valid, kind: "demo", topic: "waitlist" });
    expect(r).toMatchObject({ ok: false, errors: { topic: "invalid" }, kind: "demo" });
  });

  it("returns one code per field", () => {
    const r = parseSiteInquiry({ ...valid, name: " ", email: "nope", message: "short", team_size: "huge" });
    expect(r).toMatchObject({
      ok: false,
      errors: { name: "required", email: "invalid", message: "too_short", team_size: "invalid" },
      locale: "id",
    });
    expect(parseSiteInquiry({ ...valid, message: "x".repeat(4001) })).toMatchObject({
      ok: false,
      errors: { message: "too_long" },
    });
    expect(parseSiteInquiry({ ...valid, message: "" })).toMatchObject({ errors: { message: "required" } });
  });

  it("flags the honeypot and forms sent too fast; a form without timing (no JavaScript) passes", () => {
    expect(parseSiteInquiry({ ...valid, website: "http://spam" })).toMatchObject({
      ok: true,
      honeypot: true,
    });
    expect(parseSiteInquiry({ ...valid, elapsed_ms: 900 })).toMatchObject({ ok: true, tooFast: true });
    expect(parseSiteInquiry({ ...valid, elapsed_ms: undefined })).toMatchObject({ ok: true, tooFast: false });
  });
});

describe("page views (SITE-10)", () => {
  it("keeps only the referring host, and nothing for the site itself", () => {
    const own = ["getfieldops.tinggalpake.com", "localhost:3300"];
    expect(referrerHost("https://www.Google.com/search?q=fieldops", own)).toBe("google.com");
    expect(referrerHost("https://getfieldops.tinggalpake.com/pricing", own)).toBe("");
    expect(referrerHost("http://localhost:3300/", own)).toBe("");
    expect(referrerHost("android-app://com.slack", own)).toBe("");
    expect(referrerHost("not a url", own)).toBe("");
    expect(referrerHost(undefined, own)).toBe("");
  });

  it("accepts site paths only", () => {
    expect(normalizeSitePath("/")).toBe("/");
    expect(normalizeSitePath("/id/pricing/")).toBe("/id/pricing");
    expect(normalizeSitePath("/blog/why-an-outbox")).toBe("/blog/why-an-outbox");
    for (const bad of ["pricing", "/Pricing", "/a?b=1", "/x.php", "//evil", `/${"a".repeat(130)}`]) {
      expect(normalizeSitePath(bad)).toBeNull();
    }
  });

  it("drops crawlers, previews, scripts and headless browsers", () => {
    const chrome =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
    expect(isBotUserAgent(chrome)).toBe(false);
    expect(isBotUserAgent(chrome.replace("Chrome/", "HeadlessChrome/"))).toBe(true);
    expect(isBotUserAgent("Googlebot/2.1 (+http://www.google.com/bot.html)")).toBe(true);
    expect(isBotUserAgent("curl/8.5.0")).toBe(true);
    expect(isBotUserAgent("")).toBe(true);
  });
});
