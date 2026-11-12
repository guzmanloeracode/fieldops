CREATE TABLE "site_inquiry" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"company" text,
	"team_size" text,
	"topic" text,
	"message" text DEFAULT '' NOT NULL,
	"locale" text DEFAULT 'en' NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"handled_at" timestamp with time zone,
	"notified_at" timestamp with time zone,
	CONSTRAINT "site_inquiry_kind_check" CHECK ("site_inquiry"."kind" in ('contact', 'demo', 'waitlist')),
	CONSTRAINT "site_inquiry_status_check" CHECK ("site_inquiry"."status" in ('new', 'handled', 'spam')),
	CONSTRAINT "site_inquiry_locale_check" CHECK ("site_inquiry"."locale" in ('en', 'id'))
);
--> statement-breakpoint
CREATE TABLE "site_pageview_daily" (
	"day" date NOT NULL,
	"path" text NOT NULL,
	"referrer_host" text DEFAULT '' NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "site_pageview_daily_day_path_referrer_host_pk" PRIMARY KEY("day","path","referrer_host")
);
--> statement-breakpoint
CREATE INDEX "site_inquiry_status_created_idx" ON "site_inquiry" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "site_inquiry_unnotified_idx" ON "site_inquiry" USING btree ("created_at") WHERE notified_at is null;--> statement-breakpoint
-- No organization and no row-level security (ADR 025): the web role writes inquiries and page views for the
-- marketing site and reads them on the operator page, which is behind its own password. The default privileges
-- from 0001 already grant fieldops_app SELECT, INSERT, UPDATE and DELETE; the comments record the intent.
COMMENT ON TABLE "site_inquiry" IS 'FieldOps Site contact, demo and waitlist messages (SITE-06). Kept 12 months; not part of the demo reset.';
--> statement-breakpoint
COMMENT ON TABLE "site_pageview_daily" IS 'FieldOps Site page views per day, path and referring host (SITE-10). No personal data. Kept 13 months.';
