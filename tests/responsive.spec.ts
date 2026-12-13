import { expect, test } from "@playwright/test";
import { sections } from "../src/app/sections";

for (const width of [320, 390, 768, 1280, 1440]) {
  test("all dashboard sections at width " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Command Center", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Account", exact: true }).first()).toBeVisible();
    const nav = page.getByRole("navigation", { name: "Sections", exact: true });
    for (const [, label] of sections) {
      if (width < 768) await page.getByRole("button", { name: "More", exact: true }).click();
      await nav.getByRole("button", { name: label, exact: true }).click();
      await expect(page.getByRole("heading", { name: label, exact: true, level: 1 })).toBeVisible();
      const size = await page.locator("#content").evaluate(element => ({ width: element.clientWidth, scroll: element.scrollWidth }));
      expect(size.scroll).toBeLessThanOrEqual(size.width + 1);
    }
    await expect(page.getByText(/12 members|Principal Engineer|Production Workspace/)).toHaveCount(0);
  });
}

test("connected pages stay available and workspace APIs require sign-in", async ({ page, request }) => {
  for (const [url, title] of [["/login", "PAEOC sign-in"], ["/work", "Work board"], ["/repository", "GitHub activity"], ["/missions", "AI missions"]]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: title, exact: true, level: 1 })).toBeVisible();
  }
  for (const url of ["/api/missions", "/api/tasks", "/api/repository"]) {
    const response = await request.get(url);
    expect(response.status()).toBe(401);
    expect(response.headers()["cache-control"]).toContain("no-store");
  }
  expect((await request.post("/api/missions", { data: { notes: "Guest" } })).status()).toBe(401);
  expect((await request.post("/api/tasks", { data: { title: "Guest" } })).status()).toBe(401);
  expect((await request.patch("/api/tasks", { data: { state: "doing" } })).status()).toBe(401);
});

test("connected Command Center restores original landmarks with working actions", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 820 });
  await page.goto("/");
  const overview = page.getByRole("region", { name: "Workspace overview" });
  await expect(overview.getByRole("button")).toHaveCount(8);
  for (const heading of ["Operational Overview", "Activity Timeline", "AI Operations", "Engineering Performance"]) {
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }
  const banner = page.getByRole("banner");
  await expect(banner.getByRole("link", { name: "Quick Create work item" })).toHaveAttribute("href", "/work");
  await expect(banner.getByRole("link", { name: "Account", exact: true })).toHaveAttribute("href", "/login");
  await expect(banner.getByRole("button", { name: "Notifications" })).toHaveAttribute("onclick", "navigate('notif')");
  await overview.getByRole("button", { name: /Open Pull Requests/ }).click();
  await expect(page.getByRole("heading", { name: "Pull Requests", exact: true, level: 1 })).toBeVisible();
  await banner.getByRole("button", { name: "Notifications" }).click();
  await expect(page.getByRole("heading", { name: "Notifications & Approvals", exact: true, level: 1 })).toBeVisible();
});
