import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 1280, 1440]) {
  test("workspace navigation and width " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "PAEOC workspace" })).toBeVisible();
    await expect(page.getByText(/simulated data|deploy agent|queue mission/i)).toHaveCount(0);
    for (const [name, path] of [
      ["Work board", "/work"], ["GitHub activity", "/repository"],
      ["AI missions", "/missions"], ["Sign in or manage account", "/login"],
    ]) {
      await page.getByRole("link", { name: new RegExp(name, "i") }).click();
      await expect(page).toHaveURL(new RegExp(path + "$"));
      await expect(page.locator("main h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await page.getByRole("link", { name: "Dashboard", exact: true }).click();
    }
  });
}

test("workspace storage and integrations require authentication", async ({ request }) => {
  for (const url of ["/api/missions", "/api/tasks", "/api/repository"]) {
    const response = await request.get(url);
    expect(response.status()).toBe(401);
    expect(response.headers()["cache-control"]).toContain("no-store");
  }
  expect((await request.post("/api/missions", { data: { notes: "Guest" } })).status()).toBe(401);
  expect((await request.post("/api/tasks", { data: { title: "Guest" } })).status()).toBe(401);
  expect((await request.patch("/api/tasks", { data: { state: "doing" } })).status()).toBe(401);
});
