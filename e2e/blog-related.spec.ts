import { test, expect } from "@playwright/test";

// A published note that is neither the first nor the last in the list, so both
// the related block and the previous/next navigation are populated.
const articleUrl = "/blog/syndicalisme-histoire-mythes-strategies-gauche";

test.describe("blog related reading and article navigation", () => {
  test("shows a computed 'read next' block of three notes and prev/next links", async ({ page }) => {
    await page.goto(articleUrl);

    const related = page.locator("[data-testid='blog-related']");
    await expect(related).toBeVisible();
    await expect(related.locator("[data-testid='blog-related-link']")).toHaveCount(3);

    // Every suggestion links to another note and carries a non-empty title.
    const hrefs = await related.locator("[data-testid='blog-related-link']").evaluateAll((links) =>
      links.map((link) => ({ href: (link as HTMLAnchorElement).getAttribute("href") ?? "", text: link.textContent?.trim() ?? "" })),
    );
    for (const item of hrefs) {
      expect(item.href).toMatch(/^\/blog\/[a-z0-9-]+$/);
      expect(item.href).not.toBe(articleUrl);
      expect(item.text.length).toBeGreaterThan(0);
    }

    // The previous/next navigation is present and never points at the current note.
    const nav = page.locator("[data-testid='blog-article-nav']");
    await expect(nav).toBeVisible();
    const navHrefs = await nav
      .locator("[data-testid='blog-prev-article'], [data-testid='blog-next-article']")
      .evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).getAttribute("href") ?? ""));
    expect(navHrefs.length).toBeGreaterThan(0);
    for (const href of navHrefs) {
      expect(href).toMatch(/^\/blog\/[a-z0-9-]+$/);
      expect(href).not.toBe(articleUrl);
    }
  });

  test("fits the related and navigation blocks inside a 320px viewport", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(articleUrl);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);

    // In dev, Tailwind is injected by JS after load; wait until the first card
    // has a real layout box before measuring (the production build is static).
    const firstCard = page.locator("[data-testid='blog-related-link']").first();
    await expect(firstCard).toBeVisible();
    await expect.poll(async () => (await firstCard.boundingBox())?.width ?? 0).toBeGreaterThan(0);

    // Measure every card and nav block in one pass: getBoundingClientRect works
    // even when Playwright considers an element outside the visible area.
    const boxes = await page.evaluate(() => {
      const rects = (selector: string) =>
        [...document.querySelectorAll<HTMLElement>(selector)].map((el) => {
          const r = el.getBoundingClientRect();
          return {
            x: r.x,
            width: r.width,
            clipped: el.scrollWidth - el.clientWidth,
          };
        });
      return {
        cards: rects("[data-testid='blog-related-link']"),
        navs: rects("[data-testid='blog-prev-article'], [data-testid='blog-next-article']"),
        relatedClipped: (() => {
          const nav = document.querySelector<HTMLElement>("[data-testid='blog-related']");
          return nav ? nav.scrollWidth - nav.clientWidth : 0;
        })(),
      };
    });

    expect(boxes.cards.length).toBeGreaterThan(0);
    for (const box of boxes.cards) {
      expect(box.width).toBeGreaterThan(0);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320 + 1);
      expect(box.clipped).toBeLessThanOrEqual(1);
    }
    expect(boxes.relatedClipped).toBeLessThanOrEqual(1);

    for (const box of boxes.navs) {
      expect(box.width).toBeGreaterThan(0);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320 + 1);
    }
  });

  test("follows a related link to the suggested note", async ({ page }) => {
    await page.goto(articleUrl);
    const first = page.locator("[data-testid='blog-related-link']").first();
    const target = await first.getAttribute("href");
    expect(target).toMatch(/^\/blog\/[a-z0-9-]+$/);
    await first.scrollIntoViewIfNeeded();
    await first.click();
    // Client-side navigation can be slower than the default 5s under a parallel
    // run across five browsers; wait for the pathname explicitly.
    await page.waitForURL((url) => url.pathname === target, { timeout: 20000 });
    expect(new URL(page.url()).pathname).toBe(target);
  });
});
