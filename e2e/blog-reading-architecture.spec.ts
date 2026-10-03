import { test, expect } from "@playwright/test";

const comparisonUrl = "/blog/elections-provinciales-2026-programmes-partis-impacts";
const bilingualUrl = "/blog/syndicalisme-histoire-mythes-strategies-gauche";

test.describe("blog reading architecture", () => {
  test("routes a comparison note and exposes its reading map", async ({ page }) => {
    await page.goto(comparisonUrl);

    await expect(page.locator("article[data-blog-format='comparison']")).toBeVisible();
    await expect(page.getByRole("navigation", { name: /Dans cet article|In this article/ })).toBeVisible();
    await expect(page.locator(".blog-table-wrap table")).toHaveAttribute("aria-label", /tableau|table/i);
    const partyList = page.locator(".blog-prose ul").first().evaluate((list) => getComputedStyle(list).listStyleType);
    expect(await partyList).toBe("disc");
  });

  test("typing in the blog search never scrolls the filter bar out of view or steals focus", async ({ page }) => {
    await page.goto("/blog");
    const search = page.locator("#blog-search");
    await search.click();
    await search.pressSequentially("eco");

    // Regression: a scroll effect used to run on every keystroke and steal
    // focus from the input, hiding the filter controls above the viewport.
    await expect(search).toBeFocused();
    const visible = await search.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= window.innerHeight;
    });
    expect(visible).toBe(true);
  });

  test("stacks note tables as labelled cards at 320px (no horizontal scroll)", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(comparisonUrl);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);

    const wrap = page.locator(".blog-table-wrap").first();
    await expect(wrap).toHaveCSS("overflow-x", "visible");
    await expect(wrap.locator("table")).toHaveCSS("display", "block");
    await expect(wrap.locator(".blog-table-card-label").first()).toBeVisible();

    // The table itself must not require horizontal scrolling.
    const tableOverflow = await wrap.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(tableOverflow).toBeLessThanOrEqual(1);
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

test.describe("blog language switching", () => {
  test("the navbar switcher updates the note article without a reload", async ({ page }) => {
    await page.goto(bilingualUrl);

    const article = page.locator("article.blog-layout");
    await expect(article).toBeVisible();
    const beforeLang = await article.getAttribute("lang");
    const beforeBody = await page.locator(".blog-prose").innerText();

    await page.locator('[data-testid="language-switcher"]:visible').first().click();

    await expect(article).not.toHaveAttribute("lang", beforeLang ?? "");
    const afterBody = await page.locator(".blog-prose").innerText();
    expect(afterBody).not.toBe(beforeBody);
  });

  test("the in-note language button updates the article", async ({ page }) => {
    await page.goto(bilingualUrl);

    const article = page.locator("article.blog-layout");
    const beforeLang = await article.getAttribute("lang");

    await page.getByTestId("article-language-toggle").click();

    await expect(article).not.toHaveAttribute("lang", beforeLang ?? "");
  });
});

test.describe("mobile containment", () => {
  const routes = [
    "/",
    "/about",
    "/blog",
    "/blog/elections-provinciales-2026-programmes-partis-impacts",
    "/careers",
    "/contact",
    "/glossaire",
    "/legal/terms",
    "/legal/privacy",
    "/legal/cookies",
    "/partners",
    "/projects/questhunt",
    "/projects/pi-studio",
    "/sponsors",
    "/upcoming",
    "/simulator",
    "/simulateur-electoral",
    "/simulateur-federal",
    "/simulateur-municipal",
    "/soutien",
  ];

  test("key pages have no horizontal overflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    for (const url of routes) {
      await page.goto(url);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow, `${url} overflows horizontally`).toBe(0);
    }
  });

  test("simulator tables stack into labelled cards at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/simulator");

    const table = page.locator("[data-responsive-table]").first();
    await expect(table.locator(".rt-label").first()).toBeVisible();
    await expect(table.locator("table")).toHaveCSS("display", "block");
    const overflow = await table.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("election comparison table stacks into labelled cards at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/simulateur-electoral");
    await page.getByRole("button", { name: /Comparer tous les partis|Compare all parties/ }).click();

    const table = page.locator("[data-responsive-table]").first();
    await expect(table.locator(".rt-label").first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBe(0);
  });
});
