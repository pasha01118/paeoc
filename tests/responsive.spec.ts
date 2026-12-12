import { expect, test, type Page } from "@playwright/test";
import { sections } from "../src/app/sections";

const sizes = [
  [320, 568],
  [390, 844],
  [430, 932],
  [768, 1024],
  [820, 1180],
  [1024, 768],
  [1280, 800],
  [1440, 900],
] as const;

async function openSection(page: Page, key: string, mobile: boolean) {
  if (mobile)
    await page.getByRole("button", { name: "More", exact: true }).click();
  await page.locator(`#nav [data-key="${key}"]`).click();
}

for (const [width, height] of sizes) {
  test(`all 17 sections at ${width}×${height}`, async ({ browser }) => {
    const mobile = width < 768;
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width <= 1024,
      isMobile: mobile,
    });
    const errors: string[] = [];
    const external: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (!request.url().startsWith("http://127.0.0.1:4184/"))
        external.push(request.url());
    });
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("Command Center");
    await expect(page.locator("#nav [data-key]")).toHaveCount(17);
    if (mobile)
      await expect(
        page.locator("#bottomNav button > span:first-of-type"),
      ).toHaveText(["Home", "Missions", "Repositories", "Alerts", "More"]);
    else await expect(page.locator("#bottomNav")).toBeHidden();
    for (const [key, title] of sections) {
      await openSection(page, key, mobile);
      await expect(page.locator("h1")).toHaveText(title);
      await expect(page.locator(".simulation-label")).toHaveText("Simulated");
      const result = await page.evaluate(() => {
        const root = document.documentElement;
        const content = document.querySelector<HTMLElement>("#content")!;
        const controls = [
          ...content.querySelectorAll<HTMLElement>(
            "button, input, select, textarea, [role=button]",
          ),
        ].filter((el) => el.getClientRects().length);
        return {
          rootOverflow: root.scrollWidth - root.clientWidth,
          contentOverflow: content.scrollWidth - content.clientWidth,
          clippedControls: controls
            .filter((el) => {
              const r = el.getBoundingClientRect();
              const c = content.getBoundingClientRect();
              return r.left < c.left - 1 || r.right > c.right + 1;
            })
            .map((el) => el.textContent?.trim() || el.id),
          shortControls: controls
            .filter((el) => el.getBoundingClientRect().height < 47.5)
            .map((el) => el.textContent?.trim() || el.id),
        };
      });
      expect(result, title).toEqual({
        rootOverflow: 0,
        contentOverflow: 0,
        clippedControls: [],
        shortControls: [],
      });
      if (mobile) {
        const clearSpace = await page.evaluate(() => {
          const content = document.querySelector<HTMLElement>("#content")!;
          const nav = document.querySelector<HTMLElement>("#bottomNav")!;
          content.scrollTop = content.scrollHeight;
          return (
            nav.getBoundingClientRect().top -
            content.lastElementChild!.getBoundingClientRect().bottom
          );
        });
        expect(clearSpace, title).toBeGreaterThanOrEqual(8);
      }
    }
    expect(errors).toEqual([]);
    expect(external).toEqual([]);
    await page.close();
  });
}

test("phone taps, filtered cards, repository details and command actions", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.locator("#bottomNav [data-key=ai]").tap();
  await page.getByRole("button", { name: "Failed", exact: true }).tap();
  await expect(page.locator(".table-card button")).toHaveCount(1);
  await page.locator("#missionTitle").fill("<b>Simulated test mission</b>");
  await page.getByRole("button", { name: "Queue Mission", exact: true }).tap();
  await page.getByRole("button", { name: "Queued", exact: true }).tap();
  await expect(page.locator(".table-card")).toContainText(
    "<b>Simulated test mission</b>",
  );
  await page
    .locator(".table-card button")
    .filter({ hasText: "Simulated test mission" })
    .tap();
  await expect(page.locator("#drawer")).toBeVisible();
  expect(await page.locator("#drawer").boundingBox()).toMatchObject({
    x: 0,
    y: 0,
    width: 320,
    height: 568,
  });
  await page.getByRole("button", { name: "Close drawer" }).tap();
  await expect(page.locator("#drawer")).toBeHidden();
  await page.locator("#bottomNav [data-key=repos]").tap();
  await page.locator("#repoSearch").fill("payments-api");
  await expect(page.locator("#repoGrid > *")).toHaveCount(1);
  await page.locator("#repoGrid > *").tap();
  await expect(page.locator("#drawerTitle")).toHaveText("payments-api");
  await page.keyboard.press("Escape");
  await openSection(page, "prs", true);
  await page.getByRole("button", { name: /Draft/ }).tap();
  await expect(page.locator("#prListCards button")).toHaveCount(1);
  await page.getByRole("button", { name: "Search commands" }).tap();
  await page.locator("#cmdkInput").fill("Infrastructure");
  await page.getByRole("button", { name: "Infrastructure", exact: true }).tap();
  await expect(page.locator("h1")).toHaveText("Infrastructure");
  await page.locator("#bottomNav [data-key=notif]").tap();
  await page.getByRole("button", { name: "Approve All", exact: true }).tap();
  await expect(page.locator("main")).toContainText(/no pending|all clear/i);
  await page
    .getByRole("button", { name: "Quick Create", exact: true })
    .first()
    .tap();
  await expect(page.locator("#quickModal")).toBeVisible();
  expect(errors).toEqual([]);
  await page.close();
});

test("sidebar toggles and overlapping simulated runs update their own records", async ({
  page,
}) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Toggle sidebar" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await openSection(page, "cicd", false);
  const run = page.getByRole("button", { name: "Run Workflow", exact: true });
  await run.click();
  await run.click();
  await expect(page.locator(".table-card > button").nth(1)).toContainText(
    "success",
    { timeout: 7000 },
  );
  await expect(page.locator(".table-card > button").first()).toContainText(
    "success",
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
});

test("remaining section actions stay within the simulated workspace", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator("#perfChart")).toBeVisible();

  await openSection(page, "repos", true);
  await page.getByRole("button", { name: "Table View" }).click();
  await expect(page.locator(".repo-list-row").first()).toBeVisible();
  await page.getByLabel("Repository language").selectOption("Go");
  await expect(page.locator(".repo-list-row").first()).toContainText("Go");
  await page.getByRole("button", { name: "Card View" }).click();
  await expect(page.locator(".repo-list-row")).toHaveCount(0);

  await openSection(page, "deploy", true);
  await page.locator(".table-card button").first().click();
  await expect(page.locator("#drawerTitle")).toBeVisible();
  await page.getByRole("button", { name: "Close drawer" }).click();

  await openSection(page, "auto", true);
  await page.getByLabel("Automation Name").fill("Simulated regression automation");
  await page.getByRole("button", { name: "Save Active" }).click();
  await expect(page.getByRole("button", { name: "Pause Simulated regression automation" })).toBeVisible();
  await page.getByRole("button", { name: "Pause Simulated regression automation" }).click();
  await expect(page.getByRole("button", { name: "Activate Simulated regression automation" })).toBeVisible();

  await openSection(page, "agents", true);
  await page.getByRole("button", { name: "Deploy Agent", exact: true }).click();
  await page.locator('[onclick^="openAgent("]').first().click();
  await expect(page.locator("#drawerTitle")).toHaveText("Release Agent");
  await page.getByRole("button", { name: "Resume Agent" }).click();

  await openSection(page, "security", true);
  await page.locator(".table-card button").first().click();
  await page.getByRole("button", { name: "Mark Resolved" }).click();
  await expect(page.locator(".table-card button").first()).toContainText("resolved");

  await openSection(page, "infra", true);
  await page.getByRole("button", { name: "Refresh", exact: true }).click();
  await expect(page.locator("main")).toContainText("just now");

  await openSection(page, "api", true);
  await page.getByRole("button", { name: "Add Integration" }).click();
  await expect(page.locator("main")).toContainText("Sentry");
  await page.getByRole("button", { name: "Pause", exact: true }).first().click();

  await openSection(page, "email", true);
  await page.getByRole("button", { name: "Compose", exact: true }).click();
  await page.getByLabel("Message", { exact: true }).fill("Simulation only");
  await page.getByRole("button", { name: "Send (Simulated)", exact: true }).click();
  await expect(page.locator("#drawer")).toBeHidden();

  await openSection(page, "projects", true);
  await page.getByRole("button", { name: "New Project", exact: true }).click();
  await expect(page.locator("main")).toContainText("New initiative");
  await page.getByRole("button", { name: "Move forward", exact: true }).first().click();

  await openSection(page, "docs", true);
  await page.getByRole("button", { name: "Generate Docs", exact: true }).click();
  await page.locator('[onclick^="openDoc("]').first().click();
  await expect(page.locator("#drawerTitle")).toHaveText("API Changelog — Auto");
  await page.keyboard.press("Escape");

  await openSection(page, "analytics", true);
  await expect(page.locator("#aChart1")).toBeVisible();
  await page.getByRole("button", { name: "Build Report", exact: true }).click();
  await expect(page.locator("#toasts")).toContainText("Report building");

  await openSection(page, "settings", true);
  await page.getByLabel("Full Name", { exact: true }).fill("Simulated Analyst");
  await page.getByRole("button", { name: "Save Changes" }).click();
  await openSection(page, "command", true);
  await openSection(page, "settings", true);
  await expect(page.getByLabel("Full Name", { exact: true })).toHaveValue("Simulated Analyst");
  expect(errors).toEqual([]);
});

test("AI Operations links to account and task pages, and the API rejects guests", async ({ page, request }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "AI Operations", exact: true }).click();
  await page.getByRole("link", { name: "Sign in or manage account" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "PAEOC sign-in" })).toBeVisible();
  await page.getByRole("link", { name: "AI missions" }).click();
  await expect(page).toHaveURL(/\/missions$/);
  await expect(page.getByRole("heading", { name: "AI missions" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Draft a release summary" })).toHaveCount(0);
  expect((await request.get("/api/missions")).status()).toBe(401);
  expect((await request.post("/api/missions", { data: { notes: "Guest request" } })).status()).toBe(401);
});
