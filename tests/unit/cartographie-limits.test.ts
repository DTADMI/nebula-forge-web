import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { LIMITS, layoutIterations, type LimitId } from "../../lib/cartographie/limits";

/**
 * Le registre des limites est la seule source de verite. Deux choses peuvent
 * deriver sans qu'aucune compilation ne bronche : une limite changee sans sa
 * documentation, et une limite changee sans que la mesure qui la justifie tienne
 * encore. Ces tests tiennent les deux.
 */
// Vitest tourne depuis la racine du projet : le document est resolu depuis la.
const DOC = path.join(process.cwd(), "docs", "technical", "cartographie-relationnelle.md");

describe("registre des limites", () => {
  it("chaque limite porte une valeur entiere ou decimale et sa raison", () => {
    for (const [id, entry] of Object.entries(LIMITS)) {
      expect(typeof entry.value, id).toBe("number");
      expect(Number.isFinite(entry.value), id).toBe(true);
      expect(entry.value, id).toBeGreaterThan(0);
      expect(entry.why.length, id).toBeGreaterThan(20);
    }
  });

  it("une borne basse reste sous sa borne haute", () => {
    const pairs: Array<[LimitId, LimitId]> = [
      ["zoom.min", "zoom.max"],
      ["nodeSize.min", "nodeSize.max"],
      ["edgeThickness.min", "edgeThickness.max"],
      ["spacing.min", "spacing.max"],
      ["display.min", "display.max"],
      ["layout.iterations.min", "layout.iterations"],
      ["people.soft", "people.hard"],
      ["relations.soft", "relations.hard"],
    ];
    for (const [low, high] of pairs) {
      expect(LIMITS[low].value, `${low} < ${high}`).toBeLessThan(LIMITS[high].value);
    }
  });

  it("le plafond d'affichage par defaut tient dans ses bornes", () => {
    expect(LIMITS["display.default"].value).toBeGreaterThanOrEqual(LIMITS["display.min"].value);
    expect(LIMITS["display.default"].value).toBeLessThanOrEqual(LIMITS["display.max"].value);
  });

  it("le regroupement est propose avant le plafond dur", () => {
    expect(LIMITS["people.aggregate"].value).toBeLessThan(LIMITS["people.soft"].value);
    expect(LIMITS["people.soft"].value).toBeLessThan(LIMITS["people.hard"].value);
  });
});

describe("budget d'iterations de la simulation", () => {
  it("donne beaucoup d'iterations a un petit document et peu a un gros", () => {
    const small = layoutIterations(20);
    const medium = layoutIterations(200);
    const large = layoutIterations(500);

    expect(small).toBe(LIMITS["layout.iterations"].value);
    expect(medium).toBe(LIMITS["layout.iterations"].value);
    expect(large).toBeLessThan(medium);
  });

  it("ne descend jamais sous le minimum, meme pour un document enorme", () => {
    expect(layoutIterations(5000)).toBe(LIMITS["layout.iterations.min"].value);
    expect(layoutIterations(1)).toBe(LIMITS["layout.iterations.min"].value);
  });

  it("respecte le budget annonce a la limite douce", () => {
    const count = LIMITS["people.soft"].value;
    const pairs = (count * (count - 1)) / 2;
    const spent = pairs * layoutIterations(count);

    expect(spent).toBeLessThanOrEqual(LIMITS["layout.budget"].value * 1_000_000);
  });
});

describe("documentation des limites", () => {
  it("porte exactement les valeurs du registre, ligne par ligne", () => {
    const doc = fs.readFileSync(DOC, "utf8");
    const rows = [...doc.matchAll(/^\| `([a-zA-Z][a-zA-Z.]*)` \| (\d+(?:\.\d+)?) \|/gm)];

    expect(rows.length).toBe(Object.keys(LIMITS).length);

    for (const [, id, value] of rows) {
      const entry = LIMITS[id as LimitId];
      expect(entry, `limite inconnue dans le document : ${id}`).toBeDefined();
      expect(Number(value), `valeur documentee de ${id}`).toBe(entry.value);
    }
  });

  it("explique chaque strategie de contournement", () => {
    const doc = fs.readFileSync(DOC, "utf8");
    for (const marker of [
      "Strategie 1",
      "Strategie 2",
      "Strategie 3",
      "Strategie 4",
      "Strategie 5",
    ]) {
      expect(doc.includes(marker), `section manquante : ${marker}`).toBe(true);
    }
  });
});
