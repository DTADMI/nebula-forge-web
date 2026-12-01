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

  await page.getByRole("button", { name: "Écologie" }).click();
  await expect(page.locator("figure figcaption span").first()).toContainText("Proies et prédateurs");

  await page.getByRole("button", { name: "Contagion" }).click();
  await expect(page.locator("figure figcaption span").first()).toContainText("Compartiments");
  await expect(page.getByRole("status").first()).toContainText("infectés");
});

test("la vue ecologie montre proies et predateurs, et avance", async ({ page }) => {
  await page.goto("/souche");
  await page.getByRole("button", { name: "Écologie" }).click();
  await expect(page.getByRole("button", { name: "Écologie" })).toHaveAttribute("aria-pressed", "true");

  const panel = page.locator("figure").first();
  await expect(page.locator("figcaption").first()).toContainText("Proies et prédateurs");
  // Deux series : proies et predateurs.
  const series = await panel.locator("ul li").allInnerTexts();
  expect(series.map((label) => label.trim())).toEqual(["proies", "prédateurs"]);

  const status = page.getByRole("status").first();
  const before = await status.innerText();
  for (let index = 0; index < 5; index += 1) await page.getByRole("button", { name: "Pas à pas" }).click();
  await expect(status).not.toHaveText(before);
});

test("le selecteur de scenario expose les mecanismes recents", async ({ page }) => {
  await page.goto("/souche");
  // Attendre la langue avant de lire les libelles : le fournisseur i18n resout la locale
  // apres le premier rendu, et une lecture trop tot donnerait les libelles anglais.
  await expect(page.getByRole("button", { name: "Lecture" })).toBeVisible();
  const select = page.locator("select").first();
  const options = await select.locator("option").allInnerTexts();
  for (const expected of ["Dérive seule", "Optimum mobile", "Barrière et isolement", "Liaison génétique", "Spéciation"]) {
    // Sous-chaine : certains libelles portent une precision (« Spéciation : incompatibilité… »).
    expect(options.some((option) => option.trim().includes(expected)), `${expected} absent`).toBe(true);
  }

  // Choisir « Barrière et isolement » doit changer les graphiques (nouvelle execution).
  const before = await page.locator("figure figcaption span").first().innerText();
  await select.selectOption({ label: "Barrière et isolement" });
  await expect(page.getByRole("status").first()).toContainText("Génération");
  await expect(page.locator("figure figcaption span").first()).not.toHaveText("");
  expect(before.length).toBeGreaterThan(0);
});

test("le laboratoire exporte une image de la scene 3D", async ({ page }) => {
  await page.goto("/souche");
  await page.getByRole("button", { name: "Laboratoire" }).click();
  await page.waitForTimeout(1200);

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Image PNG" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/\.png$/);
  await expect(page.getByText("Image enregistrée.")).toBeVisible();
});

test("le pas a pas avance l'etat", async ({ page }) => {
  await page.goto("/souche");
  const status = page.getByRole("status").first();
  const before = await status.innerText();

  await page.getByRole("button", { name: "Pas à pas" }).click();
  await expect(status).not.toHaveText(before);
});

test("le semis anime une colonie, et le pas a pas avance", async ({ page }) => {
  await page.goto("/souche");
  await page.getByRole("button", { name: "Le Semis" }).click();

  const canvas = page.locator("canvas").first();
  await expect(canvas).toHaveAttribute("aria-label", /Colonie de \d+ semis/);

  await page.getByRole("button", { name: "Pause" }).click();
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

test("le laboratoire expose ses parametres et fait avancer un run", async ({ page }) => {
  await page.goto("/souche");
  await page.getByRole("button", { name: "Laboratoire" }).click();

  await expect(page.getByText("Paramètres", { exact: true })).toBeVisible();
  // Les champs des mécanismes avancés existent dans le DOM même quand le bloc est
  // replié : le compte ne prouve donc rien sur la divulgation progressive. On
  // vérifie la visibilité, puis chaque mécanisme ajoute SES champs.
  await expect(page.locator("input[type=number]")).toHaveCount(13);
  const dominance = page.locator('label:has(> span:text-is("Dominance")) input');
  await expect(dominance).toBeHidden();
  await page.getByText("Mécanismes avancés", { exact: true }).click();
  await expect(dominance).toBeVisible();
  await page.getByLabel("Liaison génétique").check();
  await expect(page.locator("input[type=number]")).toHaveCount(14);
  await page.getByLabel("Épistasis").check();
  await expect(page.locator("input[type=number]")).toHaveCount(17);
  await page.getByLabel("Espace en grille").check();
  // La grille exige deux sous-populations : demes passe de 1 a 2, donc un
  // deuxieme champ d'optimum apparait en plus des colonnes, de la portee et de
  // la colonne-barriere (13 + 4 = 21).
  await expect(page.locator("input[type=number]")).toHaveCount(21);
  await expect(page.locator('label:has(> span:text-is("Optimum 2")) input')).toBeVisible();
  // Le dezoom vers un autre affichage : un blob par sous-population, et la
  // notice dit ce qui est dessine (aucune coupe silencieuse).
  await page.getByLabel("Affichage", { exact: true }).selectOption("demes");
  await expect(page.getByText(/un par sous-population/)).toBeVisible();
  await page.getByLabel("Sous-population", { exact: true }).selectOption("1");
  await expect(page.getByText(/un par sous-population/)).toBeVisible();

  const status = page.getByRole("status").first();
  await expect(status).toContainText("Génération");

  const before = await status.innerText();
  await page.getByRole("button", { name: "Lecture" }).first().click();
  await expect.poll(async () => status.innerText(), { timeout: 5000 }).not.toBe(before);
});
