import { expect, test } from "@playwright/test";

/**
 * NF-AUDIO-001 - storage-free narration on the NFW blog.
 *
 * Runs on every installed Playwright browser (Chromium, Firefox, WebKit and
 * their mobile profiles) to confirm a note:
 *  - loads its content (not the not-found page);
 *  - never references a stored audio file (no <audio> element, no /audio/ URL);
 *  - renders the browser-voice player when the device exposes speech synthesis.
 */
test.describe("Blog narration is storage-free", () => {
  test("blog note renders and has no stored audio", async ({ page }) => {
    const response = await page.goto("/blog/langue-nationale-glottophobie-accents-quebec", {
      waitUntil: "domcontentloaded",
    });
    expect(response?.status() ?? 0).toBeLessThan(400);
    await page.waitForTimeout(2500);

    const body = await page.locator("body").innerText();
    expect(body.length).toBeGreaterThan(500);

    // Storage-free guarantee: no media element and no blog audio path.
    expect(await page.locator("audio").count()).toBe(0);
    const html = await page.content();
    expect(html).not.toContain("/audio/blog/");

    // The player appears only when the device exposes a speech engine.
    const supportsSpeech = await page.evaluate(() => "speechSynthesis" in window);
    if (supportsSpeech) {
      const player = page.getByTestId("blog-audio-player");
      await expect(player).toBeVisible();
      // Play/pause, previous, next and restart are always present.
      expect(await player.locator("button").count()).toBeGreaterThanOrEqual(3);
      expect(await player.locator("select").count()).toBeGreaterThanOrEqual(1);
      // The article body exposes the narration tracking root (word highlight,
      // click-to-read and follow all bind to it).
      await expect(page.locator("[data-audio-text-root]")).toHaveCount(1);
      // Fast seek: an interactive position slider over the sentence chunks
      // (the options panel adds more range inputs, so match at least one).
      expect(await player.locator('input[type="range"]').count()).toBeGreaterThanOrEqual(1);
      // Progressive disclosure: the advanced options live in a collapsible panel.
      await expect(player.locator("details")).toHaveCount(1);
      await expect(player.locator("summary")).toContainText(/option|confort/i);
      expect(await player.locator("details select").count()).toBeGreaterThanOrEqual(2);
    }
  });
});

test.describe("Blog narration player fits a 320px viewport", () => {
  test("no clipping and no horizontal overflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/blog/langue-nationale-glottophobie-accents-quebec", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForTimeout(2500);

    const supportsSpeech = await page.evaluate(() => "speechSynthesis" in window);
    if (!supportsSpeech) test.skip(true, "No speech engine in this browser");

    const player = page.getByTestId("blog-audio-player");
    await expect(player).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);

    const box = await player.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      expect(box.x).toBeGreaterThanOrEqual(-1);
      expect(box.x + box.width).toBeLessThanOrEqual(321);
    }

    for (const control of await player.locator("button, select, input").all()) {
      const controlBox = await control.boundingBox();
      if (controlBox) {
        expect(controlBox.x + controlBox.width).toBeLessThanOrEqual(321);
      }
    }
  });
});
