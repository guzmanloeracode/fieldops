import { createDb, deleteOldOutboxEvents, releaseStuckAiDrafts, runMigrations, schema } from "@fieldops/db";
import { deleteExpiredConversations } from "@fieldops/db";
import { count } from "drizzle-orm";
import { PgBoss } from "pg-boss";
import { draftPending, intakeModel } from "./ai";
import { draftPendingReports, releaseStuckReportDrafts } from "./reports";
import { resetDemo } from "./demo";
import { drainOutbox, releaseStuck } from "./email";
import { env } from "./env";
import { log } from "./log";
import { scheduleOps } from "./ops";
import { runSlaMonitor } from "./sla";
import { runBillingPasses } from "./billing";
import { BATCH, publishPending, relay } from "./webhooks";
import { purgeSite, siteMinute } from "./site";

const command = process.argv[2] ?? "run";

async function migrate() {
  await runMigrations({
    url: env.databaseUrl,
    migrationsFolder: env.migrationsFolder,
    appPassword: env.appDbPassword,
  });
  log.info("migrations applied");
}

async function run() {
  const { db, pool } = createDb(env.databaseUrl, { max: 5, application: "fieldops-worker" });

  if (env.demoMode) {
    if (!env.demoPassword) throw new Error("DEMO_PASSWORD is required in demo mode");
    const [orgs] = await db.select({ n: count() }).from(schema.organization);
    if (!orgs?.n) {
      log.info("empty database in demo mode: seeding");
      await resetDemo(db);
    }
  }

  // pg-boss keeps scheduled jobs durable in Postgres (ADR 007).
  const boss = new PgBoss({
    connectionString: env.databaseUrl,
    schema: "pgboss",
    application_name: "fieldops-boss",
  });
  boss.on("error", (err) => log.error({ err }, "pg-boss error"));
  await boss.start();

  await boss.createQueue("maintenance");
  await boss.schedule("maintenance", "30 3 * * *", {}, { tz: "UTC" });
  await boss.work("maintenance", async () => {
    await pool.query(`delete from email_outbox where created_at < now() - interval '14 days'`);
    await pool.query(`delete from idempotency_key where created_at < now() - interval '24 hours'`);
    await pool.query(`delete from verification where expires_at < now() - interval '1 day'`);
    await pool.query(`delete from session where expires_at < now()`);
    // Customer portal (POR-01): spent sign-in links and expired sessions; old rate-limit windows.
    await pool.query(`delete from portal_token where expires_at < now() - interval '1 day'`);
    await pool.query(`delete from portal_session where expires_at < now()`);
    await pool.query(`delete from rate_limit where window_start < now() - interval '2 days'`);
    // Read notifications are kept 90 days, unread ones a year (NOT-01).
    await pool.query(
      `delete from notification where (read_at is not null and created_at < now() - interval '90 days')
         or created_at < now() - interval '365 days'`,
    );
    // Ask FieldOps conversations are kept 30 days after their last message (AI-02).
    await deleteExpiredConversations(db);
    // Webhook events (PLT-03): sent ones as long as Relay keeps them (7 days), failed ones 30 days.
    await deleteOldOutboxEvents(db);
    // FieldOps Site (ADR 025): inquiries are kept 12 months, page views 13 months.
    await purgeSite(db);
    log.info("maintenance done");
  });

  // FieldOps Site (SITE-06, ADR 025), once a minute: forget hashed visitor addresses whose rate-limit window ended,
  // and email the operator about new contact and demo messages.
  await boss.createQueue("site-inquiries");
  await boss.schedule("site-inquiries", "* * * * *", {}, { tz: "UTC" });
  await boss.work("site-inquiries", async () => {
    const n = await siteMinute(db);
    if (n) log.info({ n }, "operator notified of site inquiries");
  });

  // SLA monitor (SLA-03): moves jobs along their deadlines and raises at-risk and breached alerts once.
  await boss.createQueue("sla-monitor");
  await boss.schedule("sla-monitor", "*/5 * * * *", {}, { tz: "UTC" });
  await boss.work("sla-monitor", async () => runSlaMonitor(db));

  // Maintenance plans (JOB-13) and the owner's daily digest (NOT-04), hourly.
  await scheduleOps(boss, db);

  // Billing (FIN-02, FIN-06): expire quotes, mark overdue invoices and send reminders, hourly so each organization's
  // local midnight is picked up soon after; every step is idempotent.
  await boss.createQueue("billing");
  await boss.schedule("billing", "15 * * * *", {}, { tz: "UTC" });
  await boss.work("billing", async () => runBillingPasses(db));

  if (env.demoMode) {
    await boss.createQueue("demo-reset");
    await boss.schedule("demo-reset", "0 0 * * *", {}, { tz: "UTC" });
    await boss.work("demo-reset", async () => resetDemo(db));
  } else {
    await boss.unschedule("demo-reset").catch(() => undefined);
  }

  // Email outbox: short poll loop. Cheap, immediate, and safe with several workers (SKIP LOCKED).
  let stopping = false;
  const loop = async () => {
    while (!stopping) {
      try {
        await releaseStuck(pool);
        const n = await drainOutbox(pool);
        if (n) log.info({ n }, "emails processed");
      } catch (err) {
        log.error({ err }, "outbox loop failed");
      }
      await new Promise((r) => setTimeout(r, 5_000));
    }
  };
  // AI drafts for portal requests (AI-01) and service reports (AI-03): a short poll like the outbox; a slow model
  // only delays this loop.
  const aiLoop = async () => {
    let ticks = 0;
    while (!stopping) {
      try {
        if (ticks++ % 20 === 0) {
          await releaseStuckAiDrafts(db);
          await releaseStuckReportDrafts(db);
        }
        await draftPending(db);
        // Service reports of completed jobs (AI-03).
        await draftPendingReports(db);
      } catch (err) {
        log.error({ err }, "ai loop failed");
      }
      await new Promise((r) => setTimeout(r, 3_000));
    }
  };
  // Webhook events (PLT-03): the integration outbox, posted to Relay. Without Relay there is nothing to post (no
  // organization can turn webhooks on), so the loop doesn't run.
  const relayLoop = async () => {
    if (!relay) return;
    while (!stopping) {
      let sent = 0;
      try {
        sent = await publishPending(db, relay);
        if (sent) log.info({ sent }, "webhook events sent");
      } catch (err) {
        log.error({ err }, "webhook outbox loop failed");
      }
      // A full batch means more are waiting: go again at once.
      if (sent < BATCH) await new Promise((r) => setTimeout(r, 2_000));
    }
  };
  const looping = Promise.all([loop(), aiLoop(), relayLoop()]);
  log.info({ demo: env.demoMode, ai: intakeModel.provider, relay: Boolean(relay) }, "worker started");

  const shutdown = async (signal: string) => {
    log.info({ signal }, "shutting down");
    stopping = true;
    await boss.stop({ graceful: true, timeout: 20_000 });
    await looping;
    await pool.end();
    process.exit(0);
  };
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

async function reset() {
  const { db, pool } = createDb(env.databaseUrl, { max: 2, application: "fieldops-reset" });
  await resetDemo(db);
  await pool.end();
}

/**
 * A fake Relay for the image E2E and local development (packages/relay): RELAY_PORT (default 8099) and
 * RELAY_API_KEY. It runs until stopped.
 */
async function fakeRelay() {
  const { startFakeRelay } = await import("@fieldops/relay");
  const port = Number(process.env.RELAY_PORT ?? 8099);
  const apiKey = process.env.RELAY_API_KEY ?? "rk_dev";
  const server = await startFakeRelay({ port, apiKey, host: "0.0.0.0" });
  log.info({ port }, "fake Relay listening");
  const stop = () => void server.close().then(() => process.exit(0));
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
}

const commands: Record<string, () => Promise<void>> = { run, migrate, reset, "fake-relay": fakeRelay };
const fn = commands[command];
if (!fn) {
  log.error(`unknown command ${command}; use run | migrate | reset | fake-relay`);
  process.exit(1);
}
fn().catch((err) => {
  log.fatal({ err }, `${command} failed`);
  process.exit(1);
});
