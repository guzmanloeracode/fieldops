import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The operator page (ADR 025): messages from the FieldOps Site's forms and its page views, behind HTTP Basic auth
// with OPERATOR_PASSWORD. infra/deploy/e2e.sh gives the web container and this run the same password.

const PASSWORD = process.env.OPERATOR_PASSWORD;
test.skip(!PASSWORD, "needs OPERATOR_PASSWORD");

const CHROME_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const ip = () => `10.2.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254) + 1}`;

test("asks for the operator's password", async ({ request }) => {
  const none = await request.get("/operator");
  expect(none.status()).toBe(401);
  expect(none.headers()["www-authenticate"]).toContain('Basic realm="FieldOps operator"');
  const wrong = await request.get("/operator", {
    headers: { Authorization: `Basic ${Buffer.from("operator:not-the-password").toString("base64")}` },
  });
  expect(wrong.status()).toBe(401);
});

test.describe("signed in as the operator", () => {
  test.use({ httpCredentials: { username: "operator", password: PASSWORD ?? "", send: "always" } });

  test("lists a site message, marks it handled and deletes it", async ({ page, request }) => {
    const email = `operator-${Date.now()}@example.com`;
    const sent = await request.post("/api/site/inquiries", {
      data: {
        kind: "demo",
        name: "Rina Wijaya",
        email,
        company: "Sejuk Teknik",
        team_size: "6-15",
        topic: "dispatch",
        message: "We schedule eight technicians from a spreadsheet today.",
        locale: "id",
        elapsed_ms: 9000,
      },
      headers: { "x-real-ip": ip() },
    });
    expect(sent.status()).toBe(201);

    await page.goto("/operator");
    const card = page.getByRole("listitem").filter({ hasText: email });
    await expect(card).toContainText("Rina Wijaya");
    await expect(card).toContainText("Sejuk Teknik");
    await expect(card).toContainText("Team: 6-15");
    await expect(card).toContainText("Bahasa Indonesia");
    await expect(card.getByRole("link", { name: "Reply" })).toHaveAttribute(
      "href",
      new RegExp(`^mailto:${email}`),
    );

    await card.getByRole("button", { name: "Mark handled" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: email })).toHaveCount(0);
    await page
      .getByRole("navigation", { name: "Status" })
      .getByRole("link", { name: /^Handled/ })
      .click();
    const handled = page.getByRole("listitem").filter({ hasText: email });
    await expect(handled).toContainText("Handled");

    await handled.getByText("More").click();
    await handled.getByRole("button", { name: "Delete permanently" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: email })).toHaveCount(0);
    await page.goto("/operator?status=all");
    await expect(page.getByText(email)).toHaveCount(0);
  });

  test("counts page views from people, not bots", async ({ page, request }) => {
    const path = `/e2e-${Date.now()}`;
    const view = (ua: string) =>
      request.post("/api/site/hits", {
        data: JSON.stringify({ p: path, r: "https://www.google.com/search?q=fieldops" }),
        headers: { "user-agent": ua, "x-real-ip": ip(), "content-type": "text/plain" },
      });
    expect((await view(CHROME_UA)).status()).toBe(204);
    expect((await view(CHROME_UA)).status()).toBe(204);
    expect((await view("curl/8.5.0")).status()).toBe(204);
    await page.goto("/operator");
    const row = page.getByRole("table", { name: "Top pages" }).getByRole("row").filter({ hasText: path });
    await expect(row).toContainText("2");
    await expect(page.getByRole("table", { name: "Top referring sites" })).toContainText("google.com");
  });

  test("axe: operator page", async ({ page }) => {
    await page.goto("/operator?status=all");
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .exclude("nextjs-portal")
      .analyze();
    const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
});
