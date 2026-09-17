import { test, expect } from "@playwright/test";

const comparisonUrl = "/blog/elections-provinciales-2026-programmes-partis-impacts";

test.describe("blog reading architecture", () => {
  test("routes a comparison note and exposes its reading map", async ({ page }) => {
    await page.goto(comparisonUrl);

    await expect(page.locator("article[data-blog-format='comparison']")).toBeVisible();
    await expect(page.getByRole("navigation", { name: /Dans cet article|In this article/ })).toBeVisible();
    await expect(page.locator(".blog-table-wrap table")).toHaveAttribute("aria-label", /tableau|table/i);
  });

  test("keeps wide tables contained at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(comparisonUrl);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    await expect(page.locator(".blog-table-wrap")).toHaveCSS("overflow-x", "auto");
  });
});
