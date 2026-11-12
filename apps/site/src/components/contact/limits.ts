// The contact form's rules, mirrored from @fieldops/shared (SITE_INQUIRY_LIMITS and the topic lists) so the static
// site doesn't ship zod. limits.test.ts keeps both in step; the server checks everything again.

export const LIMITS = { name: 120, email: 254, company: 160, message: 4000, messageMin: 10 } as const;
export const TEAM_SIZES = ["1", "2-5", "6-15", "16-50", "51+"] as const;
export const CONTACT_TOPICS = ["general", "self_hosting", "api", "waitlist"] as const;
export const DEMO_TOPICS = ["overview", "dispatch", "technicians", "payments", "ai", "api"] as const;

export type FormKind = "contact" | "demo";
export type Field = "name" | "email" | "company" | "team_size" | "topic" | "message";
export type FieldError = "required" | "invalid" | "too_long" | "too_short";
export type FormError = "too_fast" | "rate_limited" | "network" | "invalid";
export type Errors = Partial<Record<Field, FieldError>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The same checks as the server, so most mistakes are caught before sending. */
export function validate(kind: FormKind, v: Record<Field, string>): Errors {
  const e: Errors = {};
  const name = v.name.trim();
  const email = v.email.trim();
  const message = v.message.trim();
  if (!name) e.name = "required";
  else if (name.length > LIMITS.name) e.name = "too_long";
  if (!email) e.email = "required";
  else if (email.length > LIMITS.email) e.email = "too_long";
  else if (!EMAIL.test(email)) e.email = "invalid";
  if (v.company.trim().length > LIMITS.company) e.company = "too_long";
  if (message.length > LIMITS.message) e.message = "too_long";
  else if (kind === "contact" && v.topic !== "waitlist" && message.length < LIMITS.messageMin) {
    e.message = message ? "too_short" : "required";
  }
  return e;
}
