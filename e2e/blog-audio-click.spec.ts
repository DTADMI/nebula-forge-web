import { expect, test, type Page } from "@playwright/test";

/**
 * Click-to-read behaviour (question 3): clicking the article suspends or resumes
 * narration from the clicked word. Speech synthesis is stubbed so the test is
 * deterministic: the real engine cannot be driven headlessly (no audio device,
 * no voices), but the engine's own state machine still runs on top of the stub.
 */
const articleUrl = "/blog/langue-nationale-glottophobie-accents-quebec";
const PLAY_LABEL = /^(lecture|play)$/i; // FR "Lecture" / EN "Play"
const PAUSE_LABEL = /^pause$/i;

async function stubSpeech(page: Page) {
  await page.addInitScript(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    // Keep the object present (the player binds to it) but make it controllable.
    synth.getVoices = () => [];
    synth.speak = () => {
      (window as unknown as { __nfSpeakCount: number }).__nfSpeakCount =
        ((window as unknown as { __nfSpeakCount: number }).__nfSpeakCount ?? 0) + 1;
    };
    synth.cancel = () => {};
    synth.pause = () => {};
    synth.resume = () => {};
  });
}

test.describe("audio click-to-read and pause", () => {
  test("click pauses while playing, and resumes from the clicked word when paused", async ({ page }) => {
    await stubSpeech(page);
    await page.goto(articleUrl, { waitUntil: "domcontentloaded" });

    const player = page.getByTestId("blog-audio-player");
    const supported = await page.evaluate(() => "speechSynthesis" in window);
    test.skip(!supported, "No speech engine in this browser");
    await expect(player).toBeVisible();

    const toggle = page.getByTestId("audio-toggle");
    await expect(toggle).toHaveAttribute("aria-label", PLAY_LABEL);

    // Start narration: the toggle becomes Pause.
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-label", PAUSE_LABEL);

    // Click a word in the body while playing -> pause.
    const paragraph = page.locator("[data-audio-text-root] p").first();
    await expect(paragraph).toBeVisible();
    await paragraph.click({ position: { x: 40, y: 12 } });
    await expect(toggle).toHaveAttribute("aria-label", PLAY_LABEL);

    // Click again while paused -> narration resumes from the clicked word.
    await paragraph.click({ position: { x: 40, y: 12 } });
    await expect(toggle).toHaveAttribute("aria-label", PAUSE_LABEL);
  });

  test("clicking outside the article text never changes narration", async ({ page }) => {
    await stubSpeech(page);
    await page.goto(articleUrl, { waitUntil: "domcontentloaded" });
    const supported = await page.evaluate(() => "speechSynthesis" in window);
    test.skip(!supported, "No speech engine in this browser");

    const toggle = page.getByTestId("audio-toggle");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-label", PAUSE_LABEL);

    // A click on the page header is outside `[data-audio-text-root]`.
    await page.locator("h1").first().click();
    await expect(toggle).toHaveAttribute("aria-label", PAUSE_LABEL);
  });

  test("scrolling releases the follower without stopping playback", async ({ page }) => {
    await stubSpeech(page);
    await page.goto(articleUrl, { waitUntil: "domcontentloaded" });
    const supported = await page.evaluate(() => "speechSynthesis" in window);
    test.skip(!supported, "No speech engine in this browser");

    const toggle = page.getByTestId("audio-toggle");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-label", PAUSE_LABEL);

    // While narration is tracking, the follow toggle is offered and pressed.
    const follow = page.getByRole("button", { name: /suivi|follow/i });
    await expect(follow).toHaveAttribute("aria-pressed", "true");

    // A *user* scroll turns the follower off (intent event, not `scroll`).
    // We dispatch the wheel event directly: real wheel input is unavailable on
    // mobile-safari, and the handler is the thing under test.
    await page.evaluate(() => {
      window.dispatchEvent(new WheelEvent("wheel", { deltaY: 900, bubbles: true }));
    });
    await expect(follow).toHaveAttribute("aria-pressed", "false");

    // ...and playback must keep going: the toggle still says Pause.
    await expect(toggle).toHaveAttribute("aria-label", PAUSE_LABEL);
  });
});
