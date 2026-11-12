import { renderEmail } from "@fieldops/email";
import { describe, expect, it } from "vitest";

// The operator's notice of a FieldOps Site message (SITE-06, ADR 025), in the operator's language.
const props = {
  kind: "demo" as const,
  name: "Rina Wijaya",
  email: "rina@example.com",
  company: "Sejuk Teknik",
  teamSize: "6-15",
  topic: "dispatch",
  message: "We dispatch 8 technicians from WhatsApp today.\nCan we see the board?",
  visitorLocale: "id",
  url: "https://fieldops.example/operator?status=new",
};

describe("site inquiry email", () => {
  it("names the kind and sender, keeps the message's line breaks and links the operator page", async () => {
    const r = await renderEmail({ kind: "site.inquiry", to: "ops@example.com", props });
    expect(r.subject).toBe("New demo request from Rina Wijaya");
    expect(r.text).toContain("Sejuk Teknik");
    expect(r.text).toContain("Bahasa Indonesia");
    expect(r.text).toContain("Can we see the board?");
    expect(r.html).toContain("https://fieldops.example/operator?status=new");
    expect(r.html).toContain("mailto:rina@example.com");
  });

  it("reads Indonesian for an Indonesian operator, and says when there is no message", async () => {
    const r = await renderEmail({
      kind: "site.inquiry",
      to: "ops@example.com",
      locale: "id",
      props: { ...props, kind: "waitlist", message: "" },
    });
    expect(r.subject).toBe("Rina Wijaya masuk daftar tunggu Cloud Pro");
    expect(r.text).toContain("(tanpa pesan)");
  });
});
