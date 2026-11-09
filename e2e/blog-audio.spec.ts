import { expect, test } from "@playwright/test";

/**
 * NF-AUDIO-001 - storage-free narration on the NFW blog.
 *
 * Runs on every installed Playwright browser (Chromium, Firefox, WebKit and
 * their mobile profiles) to confirm a note:
 *  - loads its content (not the not-found page);
 *  - never references a stored audio file (no <audio> element, no /audio/ URL);
 *  - renders the browser-voice player when the device exposes speech synthesis.
 *
 * The voice list itself is platform-provided (speech-dispatcher on Linux) and is
 * deliberately hidden by Brave, LibreWolf and Mullvad. The player must therefore
 * INFORM when no voice is visible, and populate its selector when voices exist.
 * The platform side is guarded by `scripts/install-piper-voices.sh`, which fails
 * unless `spd-say -O` lists BOTH espeak-ng and piper-generic.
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

test.describe("Blog narration voice selector reflects the platform voices", () => {
  test("no visible voice -> the player informs instead of showing dead controls", async ({
    page,
  }) => {
    // Deterministic on every machine: no CI runner has speech-dispatcher, and
    // Brave / LibreWolf / Mullvad hide the voice list on purpose.
    await page.addInitScript(() => {
      const empty = {
        speaking: false,
        paused: false,
        pending: false,
        onvoiceschanged: null,
        getVoices: () => [],
        addEventListener() {},
        removeEventListener() {},
        speak() {},
        cancel() {},
        pause() {},
        resume() {},
      };
      Object.defineProperty(window, "speechSynthesis", { value: empty, configurable: true });
    });

    await page.goto("/blog/langue-nationale-glottophobie-accents-quebec", {
      waitUntil: "domcontentloaded",
    });
    const player = page.getByTestId("blog-audio-player");
    await expect(player).toBeVisible();

    // Two informed states are correct, and never a dead control:
    //  - a browser that can run the local neural voice offers it (NF-AUDIO-002);
    //  - otherwise the player explains that no voice is visible.
    const offer = player.getByTestId("audio-neural-offer");
    const alert = player.getByRole("alert");
    // Either informed state is correct; wait for whichever arrives first instead
    // of guessing, so the test never races the mount effect.
    await expect(offer.or(alert)).toBeVisible({ timeout: 8000 });
    if (await offer.isVisible()) {
      await expect(offer).toContainText(/neuronale|neural/i);
      await expect(player.getByTestId("audio-neural-download")).toBeEnabled();
    } else {
      await expect(alert).toContainText(/aucune voix|no voice/i);
    }
    expect(
      await player.locator('select[aria-label*="voix" i], select[aria-label*="voice" i]').count(),
    ).toBe(0);
  });

  test("a voice exists for the page language -> the selector is populated", async ({ page }) => {
    await page.goto("/blog/langue-nationale-glottophobie-accents-quebec", {
      waitUntil: "domcontentloaded",
    });
    const player = page.getByTestId("blog-audio-player");
    await expect(player).toBeVisible();
    await page.waitForTimeout(1800); // the player's voicesChecked timer

    const state = await page.evaluate(async () => {
      const synth = window.speechSynthesis;
      if (!synth) return { supported: false, total: 0, lang: "fr", langVoices: 0 };
      let voices = synth.getVoices();
      if (voices.length === 0) {
        await new Promise<void>((resolve) => {
          let done = false;
          const finish = () => {
            if (!done) {
              done = true;
              resolve();
            }
          };
          synth.addEventListener?.("voiceschanged", finish);
          setTimeout(finish, 2500);
        });
        voices = synth.getVoices();
      }
      const lang = (document.documentElement.lang || "fr").slice(0, 2).toLowerCase();
      return {
        supported: true,
        total: voices.length,
        lang,
        langVoices: voices.filter((v) => (v.lang || "").toLowerCase().startsWith(lang)).length,
      };
    });

    test.skip(!state.supported, "No speech engine in this browser");
    if (state.total === 0) {
      // The platform hides the list: the informed state is the correct result,
      // and the deterministic test above already guards it. On a browser that can
      // run the local neural voice, that informed state is the offer.
      const offer = player.getByTestId("audio-neural-offer");
      const alert = player.getByRole("alert");
      await expect(offer.or(alert)).toBeVisible({ timeout: 8000 });
      if (await offer.isVisible()) {
        await expect(offer).toContainText(/neuronale|neural/i);
      } else {
        await expect(alert).toContainText(/aucune voix|no voice/i);
      }
      return;
    }
    test.skip(state.langVoices === 0, `No ${state.lang} voice exposed by this browser`);

    const selector = player.locator('select[aria-label*="voix" i], select[aria-label*="voice" i]');
    await expect(selector).toBeVisible();
    expect(await selector.locator("option").count()).toBeGreaterThanOrEqual(1);
  });
});

test.describe("Local neural voice (NF-AUDIO-002)", () => {
  // The local voice is a download, so it is offered only when it can change
  // something: a mechanical or missing platform voice. The assertions below are
  // deterministic because the platform voices are stubbed.
  const stubVoices = `
    (names) => {
      const voices = names.map((name, index) => ({
        name,
        lang: index % 2 === 0 ? 'fr-FR' : 'en-US',
        localService: true,
        default: index === 0,
      }));
      const synth = {
        speaking: false,
        paused: false,
        pending: false,
        onvoiceschanged: null,
        getVoices: () => voices,
        addEventListener() {},
        removeEventListener() {},
        speak() {},
        cancel() {},
        pause() {},
        resume() {},
      };
      Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    }
  `;

  test("a mechanical platform voice offers the neural voice, with its size and its privacy", async ({
    page,
  }) => {
    await page.addInitScript(`(${stubVoices})(['French (France)+Edward', 'English (America)+Adam'])`);
    await page.goto("/blog/langue-nationale-glottophobie-accents-quebec", {
      waitUntil: "domcontentloaded",
    });
    const player = page.getByTestId("blog-audio-player");
    const offer = player.getByTestId("audio-neural-offer");
    await expect(offer).toBeVisible({ timeout: 8000 });
    // The reader is told what it costs and that nothing leaves the device.
    await expect(offer).toContainText(/Mo|MB/);
    await expect(offer).toContainText(/appareil|device|navigateur|browser/i);
    // And the download is a real control, not decoration.
    await expect(player.getByTestId("audio-neural-download")).toBeEnabled();
    // Nothing is stored on the device before the voice is activated, so the
    // cache notice must be absent: no dead line about a cache that does not exist.
    await expect(player.getByTestId("audio-cache")).toHaveCount(0);
  });

  test("a neural platform voice is kept: no download is proposed", async ({ page }) => {
    await page.addInitScript(
      `(${stubVoices})(['Microsoft Julie Online (Natural)', 'Microsoft Sylvie Online (Natural)'])`,
    );
    await page.goto("/blog/langue-nationale-glottophobie-accents-quebec", {
      waitUntil: "domcontentloaded",
    });
    const player = page.getByTestId("blog-audio-player");
    await expect(player).toBeVisible();
    await page.waitForTimeout(2000);
    await expect(player.getByTestId("audio-neural-offer")).toHaveCount(0);
    await expect(player).toHaveAttribute("data-audio-engine", "system");
  });

  test("a failed download is reported, and the system voice stays usable", async ({ page }) => {
    await page.addInitScript(`(${stubVoices})(['French (France)+Edward'])`);
    // Fail the model fetch: the player must say so instead of showing a button
    // that silently does nothing.
    await page.route("**/audio-voices/*.onnx", (route) => route.fulfill({ status: 503, body: "no" }));
    await page.goto("/blog/langue-nationale-glottophobie-accents-quebec", {
      waitUntil: "domcontentloaded",
    });
    const player = page.getByTestId("blog-audio-player");
    await player.getByTestId("audio-neural-download").click({ timeout: 8000 });
    await expect(player).toHaveAttribute("data-audio-neural", "error", { timeout: 30000 });
    await expect(player.getByRole("alert")).toContainText(/échoué|failed/i);
    await expect(page.getByTestId("audio-toggle")).toBeEnabled();
  });
});

test.describe("Bookmarks stay on the device (NF-UX-013)", () => {
  test("a mark is created, survives a reload and can be removed", async ({ page }) => {
    await page.goto("/blog/langue-nationale-glottophobie-accents-quebec", {
      waitUntil: "domcontentloaded",
    });
    const player = page.getByTestId("blog-audio-player");
    await player.waitFor({ state: "visible", timeout: 15000 });
    await player.locator("summary").click();

    const list = player.getByTestId("audio-bookmarks");
    await expect(list).toHaveCount(0);
    await player.getByTestId("audio-bookmark-add").click();
    await expect(list.locator("li")).toHaveCount(1);

    // Local only: the mark lives in this browser's storage, nothing is sent.
    const keys = await page.evaluate(() =>
      Object.keys(window.localStorage).filter((key) => key.startsWith("nf-audio-bookmarks")),
    );
    expect(keys.length).toBeGreaterThan(0);

    await page.reload({ waitUntil: "domcontentloaded" });
    const reloaded = page.getByTestId("blog-audio-player");
    await reloaded.waitFor({ state: "visible", timeout: 15000 });
    await reloaded.locator("summary").click();
    await expect(reloaded.getByTestId("audio-bookmarks").locator("li")).toHaveCount(1);

    await reloaded
      .getByTestId("audio-bookmarks")
      .getByRole("button", { name: /retirer|remove/i })
      .click();
    await expect(reloaded.getByTestId("audio-bookmarks")).toHaveCount(0);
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
