import { test, expect } from "@playwright/test";

/**
 * La demonstration de Souche doit etre joignable, commandable, et lisible sans la toile.
 *
 * POURQUOI ON NE CLIQUE PAS DANS LE CANVAS
 * Un clic sur des coordonnees de dessin casse au premier changement de simulation et ne
 * prouve rien de durable. Ce qui est verifie : la page se charge, les trois mecanismes
 * changent vraiment de graphiques, la commande fait avancer l'etat, le canvas porte un nom
 * accessible, et rien ne deborde a 320 px.
 */
test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    try {
      window.localStorage.setItem("nebula-forge-locale", "fr");
    } catch {
      // stockage indisponible : le test qui suit dira ce qu'il voit
    }
  });
});

test("la page de demonstration se charge et annonce son etat", async ({ page }) => {
  await page.goto("/souche");
  await expect(page.getByRole("button", { name: "Lecture" })).toBeVisible();
  await expect(page.getByRole("status").first()).toContainText("Génération");

  const canvas = page.locator("canvas").first();
  await expect(canvas).toHaveAttribute("aria-label", /Phénotype moyen/);
});

test("les trois mecanismes changent vraiment les graphiques", async ({ page }) => {
  await page.goto("/souche");
  const first = page.locator("figure figcaption span").first();
  const initial = await first.innerText();

  await page.getByRole("button", { name: "Nourriture et énergie" }).click();
  await expect(page.getByRole("button", { name: "Nourriture et énergie" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("figure figcaption span").first()).not.toHaveText(initial);
  await expect(page.getByRole("status").first()).toContainText("Jour");

  await page.getByRole("button", { name: "Contagion" }).click();
  await expect(page.locator("figure figcaption span").first()).toContainText("Compartiments");
  await expect(page.getByRole("status").first()).toContainText("infectés");
});

test("le pas a pas avance l'etat", async ({ page }) => {
  await page.goto("/souche");
  const status = page.getByRole("status").first();
  const before = await status.innerText();

  await page.getByRole("button", { name: "Pas à pas" }).click();
  await expect(status).not.toHaveText(before);
});

test("rien ne deborde a 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/souche");
  await page.waitForTimeout(400);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `debordement de ${overflow} px`).toBeLessThanOrEqual(0);
});

test("la version anglaise est bien anglaise", async ({ page, context }) => {
  await context.addInitScript(() => {
    try {
      window.localStorage.setItem("nebula-forge-locale", "en");
    } catch {
      // ignore
    }
  });
  await page.goto("/souche");
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
  await expect(page.locator("figure figcaption span").first()).toContainText("Mean phenotype");
});
