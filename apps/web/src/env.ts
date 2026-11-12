import "server-only";
import { z } from "zod";

const bool = z
  .enum(["true", "false", "1", "0"])
  .optional()
  .transform((v) => v === "true" || v === "1");

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1).default("postgres://fieldops_app:app-dev@127.0.0.1:55432/fieldops"),
  BETTER_AUTH_SECRET: z.string().min(32).default("dev-secret-dev-secret-dev-secret-dev-secret"),
  DEMO_MODE: bool,
  DEMO_PASSWORD: z.string().min(8).default("demo-dev-password"),
  S3_ENDPOINT: z.string().optional(),
  S3_REGION: z.string().default("auto"),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  /** Local upload directory, used when R2 isn't configured (ADR 015). */
  FILES_DIR: z.string().optional(),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  APP_VERSION: z.string().default("dev"),
  APP_COMMIT: z.string().default("local"),
  GITHUB_URL: z.string().default("https://github.com/guzmanloeracode/fieldops"),
  // AI (§9.7). Without a key AI features say they aren't configured; "fixture" is the E2E test double.
  ANTHROPIC_API_KEY: z.string().optional(),
  AI_PROVIDER: z.enum(["anthropic", "fixture"]).optional(),
  AI_MODEL_INTAKE: z.string().optional(),
  /** The service report writer (AI-03). */
  AI_MODEL_REPORT: z.string().optional(),
  AI_MODEL_ASSISTANT: z.string().optional(),
  /** Rate limits for AI routes (PLT-04, DEM-05). 0 turns a limit off. */
  AI_USER_HOURLY_LIMIT: z.coerce.number().int().min(0).default(20),
  AI_VISITOR_DAILY_LIMIT: z.coerce.number().int().min(0).default(15),
  AI_DAILY_LIMIT: z.coerce.number().int().min(0).default(300),
  /**
   * Online invoice payments (FIN-05): Stripe Checkout when both keys are set (test mode keys in the demo). Without
   * them the public demo, or PAYMENTS_PROVIDER=simulated, uses the simulated test checkout; otherwise customers
   * pay by bank transfer and staff record payments.
   */
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  /** "simulated" turns the simulated checkout on outside the demo. */
  PAYMENTS_PROVIDER: z.string().optional(),
  /**
   * Outgoing webhooks (PLT-03) are delivered by Relay (§11.4) with one service key for every organization. Without
   * both, the webhooks settings say they aren't configured. Development and the E2E suite point them at the fake
   * Relay server in packages/relay.
   */
  RELAY_URL: z.string().optional(),
  RELAY_API_KEY: z.string().optional(),
  /** Requests per minute on /api/v1 (PLT-04). 0 turns a limit off. */
  API_KEY_RATE_LIMIT: z.coerce.number().int().min(0).default(300),
  API_USER_RATE_LIMIT: z.coerce.number().int().min(0).default(600),
  /**
   * FieldOps Site (ADR 025). OPERATOR_PASSWORD turns on /operator (HTTP Basic auth, user "operator"); without it
   * the page doesn't exist. The rate limits apply per visitor (hashed IP address); 0 turns a limit off.
   */
  OPERATOR_PASSWORD: z.string().min(12).optional(),
  SITE_INQUIRY_HOURLY_LIMIT: z.coerce.number().int().min(0).default(5),
  SITE_INQUIRY_DAILY_LIMIT: z.coerce.number().int().min(0).default(20),
  SITE_HIT_HOURLY_LIMIT: z.coerce.number().int().min(0).default(120),
  /** Google sign-in (AUTH-02). The button only shows when both are set. */
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
});

export const env = schema.parse(process.env);
/** Cloudflare R2 is configured. Without it, uploads go to the local disk (ADR 015). */
/** Google OAuth is configured (AUTH-02). */
export const googleConfigured = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

export const r2Configured = Boolean(
  env.S3_ENDPOINT && env.S3_BUCKET && env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY,
);
