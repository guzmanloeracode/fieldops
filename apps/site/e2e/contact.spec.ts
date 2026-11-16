import AxeBuilder from "@axe-core/playwright";
import { expect, request as pwRequest, test, type APIRequestContext, type Page } from "@playwright/test";

// Contact and Book a demo (SITE-06) and page views (SITE-10) end to end: the static site's form and beacon go
// through the site's server (nginx in the image, scripts/serve.mjs locally) to FieldOps Web, and the operator page
// shows what was stored. Needs E2E_WEB_URL (FieldOps Web) and OPERATOR_PASSWORD; infra/deploy/e2e.sh sets both.

const WEB = process.env.E2E_WEB_URL;
const PASSWORD = process.env.OPERATOR_PASSWORD;
test.skip(!WEB || !PASSWORD, "needs E2E_WEB_URL and OPERATOR_PASSWORD");

const CHROME_UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";

/** Form limits are per visitor: every test gets its own address. */
const visitorIp = () => `10.${rand(255)}.${rand(255)}.${rand(254) + 1}`;
const rand = (n: number) => Math.floor(Math.random() * n);
const uniqueEmail = (tag: string) => `${tag}-${Date.now()}-${rand(1e6)}@example.com`;

let operator: APIRequestContext;
test.beforeAll(async () => {
  operator = await pwRequest.newContext({
    baseURL: WEB,
    httpCredentials: { username: "operator", password: PASSWORD!, send: "always" },
  });
});
test.afterAll(async () => operator?.dispose());

async function operatorPage(query = "?status=all"): Promise<string> {
  const res = await operator.get(`/operator${query}`);
  expect(res.status()).toBe(200);
  return res.text();
}

async function fillContact(page: Page, values: { name: string; email: string; message?: string }) {
  await page.getByRole("textbox", { name: /^Name/ }).fill(values.name);
  await page.getByRole("textbox", { name: /^Work email/ }).fill(values.email);
  if (values.message !== undefined)
    await page.getByRole("textbox", { name: /^Message/ }).fill(values.message);
}

/** The form's error summary (Next.js's route announcer is an alert too). */
const errorSummary = (page: Page) => page.getByRole("alert", { name: /problem|perlu diperbaiki/ });

test.describe("contact form", () => {
  test.beforeEach(async ({ page }) => {
    await page.setExtraHTTPHeaders({ "x-real-ip": visitorIp() });
    // The form measures how long it was open (a bot check); the fake clock lets the test skip the wait.
    await page.clock.install();
  });

  test("shows each problem next to its field, then sends", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Send message" }).click();
    const summary = errorSummary(page);
    await expect(summary).toBeFocused();
    await expect(summary).toContainText("Enter your name");
    await expect(summary).toContainText("Enter your email address");
    await expect(summary).toContainText("Write a short message");
    await expect(page.getByRole("textbox", { name: /^Name/ })).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("textbox", { name: /^Work email/ })).toHaveAccessibleDescription(
      /Enter your email address/,
    );

    const email = uniqueEmail("contact");
    await fillContact(page, {
      name: "Rina Wijaya",
      email: "rina@",
      message: "Can FieldOps run on a 2 GB server?",
    });
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(errorSummary(page)).toContainText("Enter an email address like name@company.com");

    await page.getByRole("textbox", { name: /^Work email/ }).fill(email);
    await page.getByRole("textbox", { name: /^Company/ }).fill("Sejuk Teknik");
    await page.getByLabel("Team size").selectOption("6-15");
    await page.getByLabel("Topic").selectOption("self_hosting");
    await page.clock.fastForward(5000);
    await page.getByRole("button", { name: "Send message" }).click();
    const done = page.getByRole("status");
    await expect(done).toContainText("Thanks, Rina Wijaya");
    await expect(done).toContainText(email);
    await expect(done).toBeFocused();

    const html = await operatorPage();
    expect(html).toContain(email);
    expect(html).toContain("Can FieldOps run on a 2 GB server?");
  });

  test("books a demo in Indonesian with a focus area and no message", async ({ page }) => {
    await page.goto("/id/demo");
    const email = uniqueEmail("demo");
    await page.getByRole("textbox", { name: /^Nama/ }).fill("Budi Santoso");
    await page.getByRole("textbox", { name: /^Email kantor/ }).fill(email);
    await page.getByLabel("Apa yang perlu kami tekankan?").selectOption("dispatch");
    await page.clock.fastForward(5000);
    await page.getByRole("button", { name: "Minta demo" }).click();
    await expect(page.getByRole("status")).toContainText("Terima kasih, Budi Santoso");
    const html = await operatorPage("?status=all&kind=demo");
    expect(html).toContain(email);
  });

  test("Pricing's waitlist link preselects the waitlist and stores a waitlist entry", async ({ page }) => {
    await page.goto("/contact?topic=waitlist");
    await expect(page.getByLabel("Topic")).toHaveValue("waitlist");
    const email = uniqueEmail("waitlist");
    await fillContact(page, { name: "Sari", email });
    await page.clock.fastForward(5000);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("status")).toBeVisible();
    expect(await operatorPage("?status=all&kind=waitlist")).toContain(email);
  });

  test("passes axe in light and dark, with errors showing", async ({ page }) => {
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const path of ["/contact", "/id/demo"]) {
        await page.goto(path);
        await page.getByRole("button", { name: /Send message|Minta demo/ }).click();
        await expect(errorSummary(page)).toBeVisible();
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        const problems = results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
        );
        expect(problems, `${scheme} ${path}`).toEqual([]);
      }
    }
  });
});

test.describe("contact API through the site", () => {
  const body = (over: Record<string, unknown> = {}) => ({
    kind: "contact",
    name: "Ana",
    email: uniqueEmail("api"),
    topic: "general",
    message: "A question about the API.",
    locale: "en",
    elapsed_ms: 6000,
    ...over,
  });

  test("a filled honeypot looks sent but stores nothing", async ({ request }) => {
    const data = body({ website: "https://spam.example" });
    const res = await request.post("/api/contact", { data, headers: { "x-real-ip": visitorIp() } });
    expect(res.status()).toBe(201);
    expect(await operatorPage()).not.toContain(data.email as string);
  });

  test("a form sent within seconds of opening is refused", async ({ request }) => {
    const res = await request.post("/api/contact", {
      data: body({ elapsed_ms: 400 }),
      headers: { "x-real-ip": visitorIp() },
    });
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ errors: { form: "too_fast" } });
  });

  test("limits each visitor to 5 messages an hour", async ({ request }) => {
    const ip = visitorIp();
    for (let i = 0; i < 5; i++) {
      expect(
        (await request.post("/api/contact", { data: body(), headers: { "x-real-ip": ip } })).status(),
      ).toBe(201);
    }
    const res = await request.post("/api/contact", { data: body(), headers: { "x-real-ip": ip } });
    expect(res.status()).toBe(429);
    expect(Number(res.headers()["retry-after"])).toBeGreaterThan(0);
  });

  test("returns field errors as codes", async ({ request }) => {
    const res = await request.post("/api/contact", {
      data: body({ email: "nope", message: "hi" }),
      headers: { "x-real-ip": visitorIp() },
    });
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ errors: { email: "invalid", message: "too_short" } });
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the form posts and lands on a confirmation page", async ({ page }) => {
    await page.setExtraHTTPHeaders({ "x-real-ip": visitorIp() });
    await page.goto("/contact");
    const email = uniqueEmail("nojs");
    await fillContact(page, { name: "Dewi", email, message: "Sent from a browser without JavaScript." });
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("heading", { name: "Thanks — your message is on its way" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to the form" })).toHaveAttribute("href", "/contact");
    expect(await operatorPage()).toContain(email);
  });

  test("problems come back as a list in the visitor's language", async ({ request }) => {
    const res = await request.post("/api/contact", {
      form: { kind: "demo", locale: "id", name: "", email: "x", topic: "ai", message: "" },
      headers: { "x-real-ip": visitorIp() },
    });
    expect(res.status()).toBe(400);
    const html = await res.text();
    expect(html).toContain('lang="id"');
    expect(html).toContain("Pesan Anda belum terkirim");
    expect(html).toContain("<strong>Nama</strong> wajib diisi");
    expect(html).toContain('href="/id/demo"');
  });
});

test.describe("page views", () => {
  // Automated browsers aren't counted (navigator.webdriver, headless user agents): this one passes as a person.
  test.use({ userAgent: CHROME_UA });

  test("the beacon reports each page, the referrer only on the first", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
    await page.setExtraHTTPHeaders({ "x-real-ip": visitorIp() });
    const first = page.waitForRequest((r) => r.url().endsWith("/api/hit"));
    await page.goto("/pricing", { referer: "https://news.example.org/fieldops" });
    expect(JSON.parse((await first).postData() ?? "{}")).toMatchObject({
      p: "/pricing",
      r: expect.stringContaining("news.example.org"),
    });

    const second = page.waitForRequest((r) => r.url().endsWith("/api/hit"));
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Changelog" }).click();
    const hit = JSON.parse((await second).postData() ?? "{}") as { p: string; r?: string };
    expect(hit).toEqual({ p: "/changelog" });

    await expect.poll(async () => operatorPage("?status=new")).toContain("/changelog");
    // Only the referring host is kept.
    expect(await operatorPage("?status=new")).toContain("news.example.org");
  });

  test("bots and malformed paths aren't counted", async ({ request }) => {
    const path = `/e2e-bot-${rand(1e6)}`;
    const bot = await request.post("/api/hit", {
      data: JSON.stringify({ p: path }),
      headers: { "user-agent": "Googlebot/2.1 (+http://www.google.com/bot.html)", "x-real-ip": visitorIp() },
    });
    expect(bot.status()).toBe(204);
    expect(await operatorPage()).not.toContain(path);
    const bad = await request.post("/api/hit", {
      data: JSON.stringify({ p: "/x.php?y=1" }),
      headers: { "user-agent": CHROME_UA, "x-real-ip": visitorIp() },
    });
    expect(bad.status()).toBe(400);
  });

  test("Do Not Track turns the beacon off", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "webdriver", { get: () => false });
      Object.defineProperty(navigator, "doNotTrack", { get: () => "1" });
    });
    let hits = 0;
    page.on("request", (r) => r.url().endsWith("/api/hit") && hits++);
    await page.goto("/pricing");
    await page.waitForLoadState("networkidle");
    expect(hits).toBe(0);
  });
});
