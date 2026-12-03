import { describe, expect, it } from "vitest";
import { LAB_FEATURES, availableFeatures } from "../../lib/souche/lab/features";

/**
 * Le catalogue echoue quand il devient une liste de boutons : une fonctionnalite sans
 * question, sans exigence declaree, avec un identifiant en double ou un ordre troue est
 * refusee. C'est ce qui distingue ce fichier d'un document.
 */
describe("catalogue des fonctionnalites du laboratoire", () => {
  it("chaque fonctionnalite repond a une question", () => {
    for (const feature of LAB_FEATURES) {
      expect(feature.question.length, feature.id).toBeGreaterThan(10);
      expect(feature.question.trimEnd().endsWith("?"), `${feature.id} doit poser une question`).toBe(true);
    }
  });

  it("les identifiants sont uniques et l'ordre est continu", () => {
    const ids = LAB_FEATURES.map((feature) => feature.id);
    expect(new Set(ids).size).toBe(ids.length);
    const orders = LAB_FEATURES.map((feature) => feature.order).sort((a, b) => a - b);
    expect(orders).toEqual(orders.map((_, index) => index + 1));
  });

  it("chaque fonctionnalite declare une unite, un cout et un drapeau", () => {
    for (const feature of LAB_FEATURES) {
      expect(feature.unit.length, feature.id).toBeGreaterThan(0);
      expect(["nul", "faible", "moyen", "eleve"]).toContain(feature.cost);
      expect(feature.flag.length, feature.id).toBeGreaterThan(0);
    }
  });

  it("avec identite et phenotype seulement, ce qui exige une donnee absente est bloque", () => {
    const { available, blocked } = availableFeatures(["identity", "phenotype"]);
    const availableIds = available.map((feature) => feature.id);
    expect(availableIds).toContain("focus");
    expect(availableIds).toContain("trait-focus");
    expect(availableIds).toContain("hold");
    // « espece » n'existe pas dans le modele : le mode doit dire ce qui lui manque.
    const species = blocked.find((entry) => entry.feature.id === "species-focus");
    expect(species?.missing).toEqual(["species"]);
    const replay = blocked.find((entry) => entry.feature.id === "replay");
    expect(replay?.missing).toEqual(["timeline"]);
  });

  it("avec toutes les donnees, tout est disponible et rien n'est bloque", () => {
    const all = availableFeatures(["identity", "phenotype", "species", "timeline", "exchange-format", "biomes"]);
    expect(all.blocked).toEqual([]);
    expect(all.available.length).toBe(LAB_FEATURES.length);
  });
});
