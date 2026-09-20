import { test, expect } from "@playwright/test";

const comparisonUrl = "/blog/elections-provinciales-2026-programmes-partis-impacts";

test.describe("blog reading architecture", () => {
  test("routes a comparison note and exposes its reading map", async ({ page }) => {
    await page.goto(comparisonUrl);

    await expect(page.locator("article[data-blog-format='comparison']")).toBeVisible();
    await expect(page.getByRole("navigation", { name: /Dans cet article|In this article/ })).toBeVisible();
    await expect(page.locator(".blog-table-wrap table")).toHaveAttribute("aria-label", /tableau|table/i);
    const partyList = page.locator(".blog-prose ul").first().evaluate((list) => getComputedStyle(list).listStyleType);
    expect(await partyList).toBe("disc");
  });

  test("keeps wide tables contained at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(comparisonUrl);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    await expect(page.locator(".blog-table-wrap")).toHaveCSS("overflow-x", "auto");
  });

  test("keeps the sidebar and reading column inside a desktop viewport", async ({ page }) => {
    await page.setViewportSize({ width: 1235, height: 800 });
    await page.goto(comparisonUrl);

    const metrics = await page.locator("article").evaluate((article) => {
      const prose = article.querySelector<HTMLElement>(".blog-prose");
      const firstHeading = article.querySelector<HTMLElement>(".blog-prose h2");
      const paragraph = article.querySelector<HTMLElement>(".blog-prose p");
      return {
        documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        proseWidth: prose?.getBoundingClientRect().width ?? 0,
        headingMarginBottom: firstHeading ? getComputedStyle(firstHeading).marginBottom : "",
        paragraphLineHeight: paragraph ? getComputedStyle(paragraph).lineHeight : "",
      };
    });

    expect(metrics.documentOverflow).toBe(0);
    expect(metrics.proseWidth).toBeGreaterThan(0);
    expect(metrics.headingMarginBottom).toBe("16px");
    expect(metrics.paragraphLineHeight).toBe("28.9px");
  });
});
