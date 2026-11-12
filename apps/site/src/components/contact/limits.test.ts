import {
  SITE_CONTACT_TOPICS,
  SITE_DEMO_TOPICS,
  SITE_INQUIRY_LIMITS,
  SITE_TEAM_SIZES,
  parseSiteInquiry,
} from "@fieldops/shared";
import { describe, expect, it } from "vitest";
import { CONTACT_TOPICS, DEMO_TOPICS, LIMITS, TEAM_SIZES, validate } from "./limits";

// The form mirrors the server's rules (SITE-06); if these drift, people see errors only after sending.
describe("contact form rules", () => {
  it("match @fieldops/shared", () => {
    expect(LIMITS).toEqual({
      name: SITE_INQUIRY_LIMITS.name,
      email: SITE_INQUIRY_LIMITS.email,
      company: SITE_INQUIRY_LIMITS.company,
      message: SITE_INQUIRY_LIMITS.message,
      messageMin: SITE_INQUIRY_LIMITS.messageMin,
    });
    expect([...TEAM_SIZES]).toEqual([...SITE_TEAM_SIZES]);
    expect([...CONTACT_TOPICS]).toEqual([...SITE_CONTACT_TOPICS]);
    expect([...DEMO_TOPICS]).toEqual([...SITE_DEMO_TOPICS]);
  });

  it("agree with the server on the same inputs", () => {
    const cases = [
      { kind: "contact", name: "", email: "x", company: "", team_size: "", topic: "general", message: "hi" },
      {
        kind: "contact",
        name: "Rina",
        email: "rina@example.com",
        company: "",
        team_size: "",
        topic: "waitlist",
        message: "",
      },
      {
        kind: "demo",
        name: "Rina",
        email: "rina@example.com",
        company: "A".repeat(161),
        team_size: "2-5",
        topic: "ai",
        message: "",
      },
      {
        kind: "contact",
        name: "Rina",
        email: "rina@example.com",
        company: "",
        team_size: "",
        topic: "api",
        message: "Is there a webhook for invoices?",
      },
    ] as const;
    for (const c of cases) {
      const client = validate(c.kind, c);
      const server = parseSiteInquiry(c);
      expect(client, JSON.stringify(c)).toEqual(server.ok ? {} : server.errors);
    }
  });
});
