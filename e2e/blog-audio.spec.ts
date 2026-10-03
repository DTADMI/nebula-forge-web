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
      const selects = await player.locator("select").count();
      expect(selects).toBeGreaterThanOrEqual(1);
      expect(selects).toBeLessThanOrEqual(2);
      await expect(player.locator("button")).toHaveCount(3);
    }
  });
});
