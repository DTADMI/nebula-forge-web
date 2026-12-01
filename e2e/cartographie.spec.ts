import { test, expect } from "@playwright/test";

/**
 * La cartographie relationnelle doit etre joignable et fonctionner sans toile.
 *
 * POURQUOI CE TEST N'EXISTE PAS POUR LE CANVAS
 * Un clic sur des coordonnees de canvas est un test qui casse au premier changement de
 * simulation : il ne prouverait rien de durable. Ce qui est verifie ici, c'est le
 * CONTRAT de la page : elle se charge, la recherche filtre vraiment, le tableau porte
 * les memes donnees que la carte, l'export produit un fichier, et rien ne deborde a
 * 320 px. Le dessin lui-meme est couvert par les tests unitaires (toile enregistreuse).
 */

// Le site est en francais par defaut, mais le fournisseur i18n suit d'abord la
// langue du navigateur : un Chromium neuf demande l'anglais et l'interface sortirait
// en anglais. On fixe donc la langue attendue au lieu de dependre de la machine qui
// execute le test.
test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    try {
      window.localStorage.setItem("nebula-forge-locale", "fr");
    } catch {
      // stockage indisponible : le test qui suit dira ce qu'il voit
    }
  });
});

const SAMPLE_PEOPLE = 7;
const SAMPLE_RELATIONS = 8;

test("la page se charge et annonce ses compteurs", async ({ page }) => {
  const response = await page.goto("/cartographie");

  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Cartographie relationnelle");
  await expect(page.getByRole("img", { name: /Exemple/i })).toBeVisible();
  await expect(page.getByText(`${SAMPLE_PEOPLE}/${SAMPLE_PEOPLE}`)).toBeVisible();
});

test("le tableau montre les memes liens que la carte, et la recherche filtre", async ({ page }) => {
  await page.goto("/cartographie");
  await page.getByRole("button", { name: "Tableau" }).click();

  const rows = page.locator("main tbody tr");
  await expect(rows).toHaveCount(SAMPLE_RELATIONS);

  const search = page.locator("#cartographie-search");
  await search.fill("Elise");
  await expect(page.getByText(`1/${SAMPLE_PEOPLE}`)).toBeVisible();
  await expect(rows).toHaveCount(0);

  await search.fill("zzz");
  await expect(page.getByText(/Aucune personne ne correspond/)).toBeVisible();

  await page.getByRole("button", { name: "Effacer la recherche" }).click();
  await expect(rows).toHaveCount(SAMPLE_RELATIONS);
});

test("l'arbre affiche la racine et la vue revient au graphe", async ({ page }) => {
  await page.goto("/cartographie");
  await page.getByRole("button", { name: "Arbre" }).click();

  await expect(page.getByText("Ada").first()).toBeVisible();
  await expect(page.getByText(/La toile n'est pas utilisée dans cette vue/)).toBeVisible();

  await page.getByRole("button", { name: "Graphe 2D" }).click();
  await expect(page.getByRole("img", { name: /Exemple/i })).toBeVisible();
});

test("l'export de donnees produit un fichier", async ({ page }) => {
  await page.goto("/cartographie");
  await page.getByRole("tab", { name: "Fichier de données" }).click();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "JSON" }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toMatch(/\.json$/);
});

/**
 * Selection et placement, sans viser un pixel.
 *
 * POURQUOI PAS UN CLIC SUR LE CANVAS
 * J'ai d'abord ecrit ce test en cherchant un noeud dans les pixels du canvas. Il a
 * trouve un vrai defaut (la zone cliquable etait plus petite que la tache dessinee,
 * corrige depuis), puis il est reste fragile : il dependait de la simulation de
 * forces, donc de la position exacte d'un noeud. Ce qui est verifie ici est le
 * CONTRAT : une personne se selectionne au clavier, son detail s'ouvre, et le mode
 * placement s'annonce. La precision du glissement est prouvee par un test unitaire
 * de `screenDeltaToWorld`, ou elle est mesurable.
 */
test("une personne se selectionne sans viser la toile, et le mode placement s'annonce", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/cartographie");
  await page.getByRole("tab", { name: "Détails" }).click();

  await page.getByLabel("Choisir une personne").selectOption("elise");
  await expect(page.getByRole("button", { name: "Centrer" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Masquer" })).toBeVisible();

  await page.getByRole("button", { name: "Centrer" }).click();
  await page.getByRole("button", { name: "Placer les noeuds" }).click();
  await expect(page.getByText("Mode placement")).toBeVisible();
  await expect(page.getByRole("button", { name: "Placer les noeuds" })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Masquer" }).click();
  // Un masquage doit se voir dans le compteur, pas seulement disparaitre de la toile.
  await expect(page.getByText("6/7")).toBeVisible();
});

/**
 * La matrice repond a « qui relie qui », que la toile ne montre pas : deux groupes
 * peuvent avoir beaucoup de liens sans que ces liens aillent l'un vers l'autre.
 * C'est une vraie table HTML, donc lisible sans canvas.
 */
test("la matrice donne un nombre par case, sans canvas", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/cartographie");

  await page.getByRole("button", { name: "Matrice" }).click();
  await expect(page.getByRole("table")).toBeVisible();
  // L'exemple livre a deux groupes declares : ils forment les lignes et les colonnes.
  await expect(page.getByRole("columnheader").filter({ hasText: "Personnes" }).first()).toBeVisible();
  await expect(page.getByRole("rowheader").first()).toBeVisible();
});

/**
 * Au-dela de 500 personnes, le detail n'est pas « ralenti » : il est illisible.
 * L'import ouvre donc le mode Tendances, et les vues de detail deviennent
 * indisponibles AVEC leur raison, tandis qu'un document de 600 personnes reste
 * parfaitement consultable.
 */
test("au-dela de 500 personnes, l'import ouvre les Tendances et retire le detail", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/cartographie");
  await page.getByRole("tab", { name: "Importer" }).click();

  const people = Array.from({ length: 600 }, (_, index) => ({
    id: `p${index}`,
    name: `Personne ${index}`,
    group: index % 3 ? "g1" : "g2",
  }));
  const relations = Array.from({ length: 300 }, (_, index) => ({
    from: `p${index}`,
    to: `p${index + 1}`,
  }));
  await page.getByLabel("Ou collez le contenu").fill(
    JSON.stringify({ title: "Grand", people, relations }),
  );
  await page.getByRole("button", { name: "Analyser" }).click();

  await expect(page.getByText(/ouverture en mode Tendances/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tendances" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Graphe" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Galaxie 3D" })).toBeDisabled();
  await expect(page.getByText("Répartition par groupe")).toBeVisible();
});

/**
 * Le mode « Tendances » n'est pas un mode degrade : il repond a d'autres questions
 * (ou sont les gens, quels liens dominent, est-ce que ca circule entre groupes, qui
 * reste a l'ecart) et il est disponible a TOUTE taille, y compris sur l'exemple de
 * sept personnes.
 */
test("le mode Tendances repond aux questions de structure, sans canvas", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/cartographie");

  await page.getByRole("button", { name: "Tendances" }).click();
  await expect(page.getByRole("heading", { name: "Tendances" })).toBeVisible();
  await expect(page.getByText("Répartition par groupe")).toBeVisible();
  await expect(page.getByText("Composition des liens")).toBeVisible();
  await expect(page.getByText("Personnes sans aucun lien")).toBeVisible();
  await expect(page.getByText("Liens qui traversent deux groupes")).toBeVisible();
});

/**
 * L'accessibilite de la toile, deuxieme chemin : deplacer au clavier et lire les
 * distances sans canvas. Sans ces deux chemins, le seul geste possible demande une
 * souris et une visee au pixel.
 */
test("la personne selectionnee se deplace au clavier et la table donne les distances", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/cartographie");
  await page.getByRole("tab", { name: "Détails" }).click();
  await page.getByLabel("Choisir une personne").selectOption("elise");

  await page.getByRole("button", { name: "Placer les noeuds" }).click();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText(/Position :/)).toBeVisible();

  await page.getByRole("button", { name: "Tableau" }).click();
  await expect(page.getByRole("heading", { name: /Distances depuis/ })).toBeVisible();
  await expect(page.getByText(/px$/).first()).toBeVisible();
});

/**
 * Relier deux personnes par le chemin sans toile : c'est celui du clavier et du
 * lecteur d'ecran, et le seul que Playwright peut viser sans dependre du pixel ou
 * tombe un noeud.
 */
test("relier deux personnes sans viser la toile, et l'annoncer", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/cartographie");
  await page.getByRole("tab", { name: "Détails" }).click();

  await page.getByLabel("Choisir une personne").selectOption("elise");
  await page.getByLabel("Relier à", { exact: true }).selectOption("claire");
  await page.getByRole("button", { name: "Créer le lien" }).click();

  await expect(page.getByText(/Lien créé/)).toBeVisible();

  // Le lien doit exister dans les donnees, pas seulement dans un message.
  await page.getByRole("tab", { name: "Modifier" }).click();
  await expect(page.getByRole("heading", { name: /Relations \(\d+\)/ })).toContainText("Relations (");
  await expect(page.getByText("elise → claire")).toBeVisible();
});

/**
 * Les strategies au-dela d'une limite doivent exister SANS canvas, sinon elles ne sont
 * joignables ni au clavier ni au lecteur d'ecran : le regroupement se bascule dans les
 * reglages, et l'accordeon (isoler un groupe) dans les filtres.
 */
test("le regroupement et l'accordeon se pilotent sans canvas", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/cartographie");

  await page.getByRole("button", { name: "Regrouper par groupe" }).click();
  await expect(page.getByText(/Regroupement actif : 2 noeuds/)).toBeVisible();

  await page.getByRole("button", { name: "Revenir au detail" }).click();
  await expect(page.getByText(/Regroupement actif/)).toBeHidden();

  await page.getByRole("tab", { name: "Filtres" }).click();
  await page.getByRole("button", { name: "Voir seulement le groupe Personnes vivantes" }).click();
  await expect(page.getByText("Groupe affiché seul : Personnes vivantes")).toBeVisible();
  // L'exemple compte cinq personnes vivantes et deux disparues.
  await expect(page.getByText("5/7")).toBeVisible();

  await page.getByRole("button", { name: "Voir tous les groupes" }).click();
  await expect(page.getByText("7/7")).toBeVisible();
});

/**
 * L'impression est une sortie annoncee (« PDF ») : elle doit donc etre verifiee comme
 * telle. On emule le media d'impression et on lit les styles calcules : la navigation
 * disparait, la carte reste, et aucune commande ne s'imprime.
 */
test("l'impression ne garde que la carte et son explication", async ({ page }) => {
  await page.goto("/cartographie");
  await expect(page.getByRole("img", { name: /Exemple/i })).toBeVisible();

  await page.emulateMedia({ media: "print" });
  const result = await page.evaluate(() => {
    const navbar = document.querySelector("header.fixed");
    const canvas = document.querySelector("main canvas");
    const buttons = [...document.querySelectorAll("[data-cartographie-print] button")];
    return {
      navbar: navbar ? getComputedStyle(navbar).display : "absent",
      canvas: canvas ? getComputedStyle(canvas).display : "absent",
      visibleButtons: buttons.filter((button) => getComputedStyle(button).display !== "none").length,
      printedButtons: buttons.length,
    };
  });

  expect(result.printedButtons).toBeGreaterThan(0);
  expect(result.navbar).toBe("none");
  expect(result.canvas).not.toBe("none");
  expect(result.visibleButtons).toBe(0);
});

test("a 1280 x 900, la surface ne defile pas et le panneau tient par onglets", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/cartographie");
  await expect(page.getByRole("tab", { name: "Réglages" })).toBeVisible();

  const metrics = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
  }));
  expect(metrics.scrollHeight, `defilement de ${metrics.scrollHeight - metrics.innerHeight} px`).toBeLessThanOrEqual(
    metrics.innerHeight + 1
  );

  await page.getByRole("tab", { name: "Filtres" }).click();
  await expect(page.locator("#cartographie-sheet-heading")).toHaveText("Filtres");
  await page.getByRole("tab", { name: "Réglages" }).click();
  await expect(page.locator("#cartographie-sheet-heading")).toHaveText("Réglages");
});

test("a 320 px, rien ne deborde et les panneaux restent joignables", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/cartographie");

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(1);

  await page.getByRole("button", { name: "Panneaux" }).click();
  await expect(page.getByRole("dialog", { name: "Panneaux de la carte" })).toBeVisible();
  await page.getByRole("tab", { name: "Filtres" }).click();
  await expect(page.getByRole("checkbox").first()).toBeVisible();

  await page.getByRole("button", { name: "Fermer les panneaux" }).click();
  await expect(page.getByRole("dialog", { name: "Panneaux de la carte" })).toBeHidden();
});

test("la galaxie 3D monte une scene WebGL et garde les etiquettes", async ({ page }) => {
  await page.goto("/cartographie");
  await page.getByRole("button", { name: "Galaxie 3D" }).click();

  await expect(page.locator("canvas").first()).toBeVisible();
  await expect(page.getByText("Claire", { exact: true })).toBeVisible();
  await expect(page.getByText(/Glissez pour tourner/)).toBeVisible();
});

test("la galaxie 3D exporte une image PNG", async ({ page }) => {
  await page.goto("/cartographie");
  await page.getByRole("button", { name: "Galaxie 3D" }).click();
  await page.waitForTimeout(1200);

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "PNG" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/\.png$/);
});
