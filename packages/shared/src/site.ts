import { z } from "zod";

// FieldOps Site (PRD §12): the contact and Book a demo form (SITE-06) and privacy-friendly page views (SITE-10).
// The marketing site is static; its nginx forwards /api/contact and /api/hit to FieldOps Web, which validates with
// these schemas and stores the rows in two tables outside any organization (ADR 025).

export const SITE_INQUIRY_KINDS = ["contact", "demo", "waitlist"] as const;
export type SiteInquiryKind = (typeof SITE_INQUIRY_KINDS)[number];
/** What the form says it is; a contact message about the Cloud Pro waitlist is stored as `waitlist`. */
export const SITE_FORM_KINDS = ["contact", "demo"] as const;
export type SiteFormKind = (typeof SITE_FORM_KINDS)[number];

export const SITE_INQUIRY_STATUSES = ["new", "handled", "spam"] as const;
export type SiteInquiryStatus = (typeof SITE_INQUIRY_STATUSES)[number];

export const SITE_TEAM_SIZES = ["1", "2-5", "6-15", "16-50", "51+"] as const;
export type SiteTeamSize = (typeof SITE_TEAM_SIZES)[number];

/** Contact topics, and the areas a demo can focus on. */
export const SITE_CONTACT_TOPICS = ["general", "self_hosting", "api", "waitlist"] as const;
export const SITE_DEMO_TOPICS = ["overview", "dispatch", "technicians", "payments", "ai", "api"] as const;
export const SITE_TOPICS = [...new Set([...SITE_CONTACT_TOPICS, ...SITE_DEMO_TOPICS])] as [
  string,
  ...string[],
];

export const SITE_LOCALES = ["en", "id"] as const;
export type SiteLocale = (typeof SITE_LOCALES)[number];

/** Field limits, mirrored by the site's form (apps/site/src/components/contact/limits.ts; a test keeps them equal). */
export const SITE_INQUIRY_LIMITS = {
  name: 120,
  email: 254,
  company: 160,
  message: 4000,
  /** A contact message needs a few words; a demo request or waitlist entry may leave it empty. */
  messageMin: 10,
  /** Milliseconds between the form appearing and being sent: faster than this is a bot. */
  minElapsedMs: 3000,
} as const;

/** Error codes per field, which the site turns into messages in the visitor's language. */
export type SiteFieldError = "required" | "invalid" | "too_long" | "too_short";
export type SiteInquiryField = "name" | "email" | "company" | "team_size" | "topic" | "message";

const blankToNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);
const L = SITE_INQUIRY_LIMITS;

export const siteInquirySchema = z.object({
  kind: z.enum(SITE_FORM_KINDS).default("contact"),
  name: z.string().trim().min(1).max(L.name),
  email: z.string().trim().toLowerCase().max(L.email).pipe(z.email()),
  company: z.preprocess(blankToNull, z.string().trim().max(L.company).nullable()).optional(),
  team_size: z.preprocess(blankToNull, z.enum(SITE_TEAM_SIZES).nullable()).optional(),
  topic: z.preprocess(blankToNull, z.enum(SITE_TOPICS).nullable()).optional(),
  message: z.string().trim().max(L.message).default(""),
  locale: z.preprocess(blankToNull, z.enum(SITE_LOCALES).nullable()).optional(),
  /** Honeypot: hidden from people and assistive technology; anything in it means a bot. */
  website: z.string().optional(),
  /** Milliseconds the form was open, measured in the browser (no clock skew). Missing when JavaScript is off. */
  elapsed_ms: z.preprocess(blankToNull, z.coerce.number().int().nonnegative().nullable()).optional(),
});
export type SiteInquiryInput = z.input<typeof siteInquirySchema>;

/** A validated inquiry, ready to store. */
export interface SiteInquiryDraft {
  kind: SiteInquiryKind;
  name: string;
  email: string;
  company: string | null;
  teamSize: SiteTeamSize | null;
  topic: string | null;
  message: string;
  locale: SiteLocale;
}

export type SiteInquiryParse =
  | { ok: true; draft: SiteInquiryDraft; honeypot: boolean; tooFast: boolean }
  | {
      ok: false;
      errors: Partial<Record<SiteInquiryField, SiteFieldError>>;
      locale: SiteLocale;
      kind: SiteFormKind;
    };

const FIELDS: SiteInquiryField[] = ["name", "email", "company", "team_size", "topic", "message"];

/** Rules across fields: a contact message needs a few words, and each kind has its own topics. */
function crossFieldErrors(raw: Record<string, unknown>, kind: SiteFormKind) {
  const errors: Partial<Record<SiteInquiryField, SiteFieldError>> = {};
  const message = typeof raw.message === "string" ? raw.message.trim() : "";
  if (kind === "contact" && raw.topic !== "waitlist" && message.length < L.messageMin) {
    errors.message = message.length === 0 ? "required" : "too_short";
  }
  const allowed: readonly unknown[] = kind === "demo" ? SITE_DEMO_TOPICS : SITE_CONTACT_TOPICS;
  if (typeof raw.topic === "string" && raw.topic.trim() !== "" && !allowed.includes(raw.topic)) {
    errors.topic = "invalid";
  }
  return errors;
}

/** Validates a form submission (JSON or form fields) and maps problems to one error code per field. */
export function parseSiteInquiry(input: unknown): SiteInquiryParse {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const locale: SiteLocale = raw.locale === "id" ? "id" : "en";
  const kind: SiteFormKind = raw.kind === "demo" ? "demo" : "contact";
  const parsed = siteInquirySchema.safeParse(raw);
  const cross = crossFieldErrors(raw, kind);
  if (!parsed.success || Object.keys(cross).length > 0) {
    const errors: Partial<Record<SiteInquiryField, SiteFieldError>> = { ...cross };
    for (const issue of parsed.success ? [] : parsed.error.issues) {
      const field = issue.path[0] as SiteInquiryField;
      if (!FIELDS.includes(field) || errors[field]) continue;
      const value = raw[field];
      const empty =
        value === undefined || value === null || (typeof value === "string" && value.trim() === "");
      errors[field] =
        issue.code === "too_big"
          ? "too_long"
          : issue.code === "too_small"
            ? empty
              ? "required"
              : "too_short"
            : empty
              ? "required"
              : "invalid";
    }
    // Problems only in fields the form doesn't show (kind, honeypot, timing) are treated as a bad request.
    if (Object.keys(errors).length === 0) errors.message = "invalid";
    return { ok: false, errors, locale, kind };
  }
  const v = parsed.data;
  const draft: SiteInquiryDraft = {
    kind: v.kind === "demo" ? "demo" : v.topic === "waitlist" ? "waitlist" : "contact",
    name: v.name,
    email: v.email,
    company: v.company ?? null,
    teamSize: v.team_size ?? null,
    topic: v.topic ?? null,
    message: v.message,
    locale: v.locale ?? "en",
  };
  return {
    ok: true,
    draft,
    honeypot: Boolean(v.website && v.website.trim()),
    tooFast: v.elapsed_ms != null && v.elapsed_ms < L.minElapsedMs,
  };
}

// ------------------------------------------------------------------ page views (SITE-10)

/** Paths the beacon may report: lowercase site paths, no query string, no dots. */
export const SITE_PATH_PATTERN = /^\/[a-z0-9/-]{0,120}$/;

export const siteHitSchema = z.object({
  p: z.string().regex(SITE_PATH_PATTERN),
  r: z.string().max(2048).optional().nullable(),
});

/** "/pricing/" → "/pricing"; "//x" and other odd paths → null. */
export function normalizeSitePath(path: string): string | null {
  if (!SITE_PATH_PATTERN.test(path) || path.includes("//")) return null;
  return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
}

/**
 * The referring site's host name, the only thing kept about where a visitor came from. Links from the site
 * itself (`ownHosts`) and anything that isn't an http(s) URL count as direct visits ("").
 */
export function referrerHost(referrer: string | null | undefined, ownHosts: string[]): string {
  const m = /^https?:\/\/(?:[^@/?#]*@)?([a-z0-9.-]+)(?::\d+)?(?:[/?#]|$)/i.exec(referrer?.trim() ?? "");
  if (!m) return "";
  const host = m[1]!.toLowerCase().replace(/^www\./, "");
  const own = ownHosts.map((h) =>
    h
      .toLowerCase()
      .replace(/:\d+$/, "")
      .replace(/^www\./, ""),
  );
  if (own.includes(host)) return "";
  return host.slice(0, 253);
}

const BOT_UA =
  /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|fetch|curl|wget|python|httpclient|okhttp|java\/|go-http|axios|node|monitor|uptime|pingdom|facebookexternalhit|embedly|whatsapp|telegram|discord|slack|scan|archive/i;

/** Crawlers, link previews, monitors, scripts and headless browsers aren't visitors. An empty agent counts as one. */
export function isBotUserAgent(ua: string | null | undefined): boolean {
  if (!ua || ua.trim().length < 10) return true;
  return BOT_UA.test(ua);
}
