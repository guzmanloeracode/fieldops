import { describe, expect, it } from "vitest";
import { isOperator, safeEqual } from "./operator-auth";

// The operator page's Basic auth (ADR 025).
const basic = (user: string, pass: string) => `Basic ${btoa(`${user}:${pass}`)}`;

describe("operator auth", () => {
  it("accepts the operator's user name and password only", async () => {
    const pw = "correct horse battery";
    expect(await isOperator(basic("operator", pw), pw)).toBe(true);
    expect(await isOperator(basic("operator", "wrong"), pw)).toBe(false);
    expect(await isOperator(basic("admin", pw), pw)).toBe(false);
    expect(await isOperator(`Bearer ${pw}`, pw)).toBe(false);
    expect(await isOperator("Basic %%%", pw)).toBe(false);
    expect(await isOperator(null, pw)).toBe(false);
  });

  it("is off without a configured password", async () => {
    expect(await isOperator(basic("operator", ""), undefined)).toBe(false);
    expect(await isOperator(basic("operator", ""), "")).toBe(false);
  });

  it("compares strings of any length", async () => {
    expect(await safeEqual("abc", "abc")).toBe(true);
    expect(await safeEqual("abc", "abcd")).toBe(false);
  });

  it("keeps colons in passwords", async () => {
    expect(await isOperator(basic("operator", "a:b:c-long-pass"), "a:b:c-long-pass")).toBe(true);
  });
});
