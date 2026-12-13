import { expect, test } from "@playwright/test";

test("integration gallery filters on mobile and links to provider setup", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/integrations");
  await page.getByRole("button", { name: "MCP", exact: true }).click();
  await expect(page.getByRole("heading", { name: "GitHub MCP Server" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Release summary" })).toHaveCount(0);
  await page.getByRole("searchbox").fill("Vercel");
  await expect(page.getByRole("link", { name: "View client setup" })).toHaveAttribute("href", /vercel\.com/);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("Vercel deployment activity requires authentication", async ({ request }) => {
  const response = await request.get("/api/vercel");
  expect(response.status()).toBe(401);
});
