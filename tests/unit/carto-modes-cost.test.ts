import { describe, expect, it } from "vitest";
import { buildTrends } from "../../lib/cartographie/trends";
import { buildGroupMatrix } from "../../lib/cartographie/matrix";
import type { ResolvedDocument } from "../../lib/cartographie/schema";

/**
 * COUT DES MODES D'OBJECTIF, mesure et non impression.
 *
 * Le registre de la cartographie a deja porte un « 60 ms » pour un rendu a 142 ms,
 * mesure avec les mauvaises options. Une ligne de RAF qui parle de « mode lourd »
 * sans chiffre est une opinion. Ce test mesure deux choses qui ne dependent pas de la
 * machine : combien de noeuds le mode produit, et combien de temps la decision coute.
 */
function makeDocument(people: number, groups: number, events: number): ResolvedDocument {
  const personList = Array.from({ length: people }, (_, index) => ({
    id: `p${index}`,
    name: `Personne ${index}`,
    group: `g${index % groups}`,
    color: "#6ee7b7",
    shape: "circle" as const,
    labelStyle: {},
    birthYear: 1800 + (index % 120),
    deathYear: 1860 + (index % 120),
  }));
  const legendEntries = Array.from({ length: groups }, (_, index) => ({
    id: `g${index}`,
    label: `Groupe ${index}`,
    color: "#6ee7b7",
    scope: "group" as const,
  }));
  const relations = Array.from({ length: events }, (_, index) => ({
    from: `p${index % people}`,
    to: `p${(index * 7) % people}`,
    color: "#94a3b8",
    lineStyle: "solid" as const,
    direction: "none" as const,
    weight: 1,
    kind: `g${index % groups}`,
  }));
  return {
    title: "Mesure",
    people: personList,
    relations,
    legend: { title: "Groupes", entries: legendEntries },
  } as unknown as ResolvedDocument;
}

/**
 * Les deux modes coutent en GROUPPES declarés, pas en personnes : un document de
 * 1200 personnes et 24 groupes produit 576 cellules, contre 64 a 8 groupes. C'est donc
 * le nombre de groupes qu'il faut borner, et il ne l'etait pas : 300 groupes auraient
 * demande 90 000 cellules, dans le DOM.
 */
describe("cout des modes Tendances et Matrice", () => {
  it("rapporte les chiffres, sans seuil invente", () => {
    for (const people of [200, 500, 1200]) {
      for (const groups of [8, 24]) {
        const document = makeDocument(people, groups, people);
        const started = performance.now();
        const trends = buildTrends(document);
        const trendsMs = performance.now() - started;
        const startedMatrix = performance.now();
        const matrix = buildGroupMatrix(document);
        const matrixMs = performance.now() - startedMatrix;
        // Budget de decision : 16 ms, le meme que le pas d'une simulation. Au-dela, le
        // mode ne peut pas se rafraichir a chaque changement de filtre.
        expect(trendsMs).toBeLessThan(16);
        expect(matrixMs).toBeLessThan(16);
        process.stdout.write(
          `COUT personnes=${people} groupes=${groups} | tendances ${trendsMs.toFixed(2)} ms, ` +
          `${trends.groups.length} groupes, ${trends.kinds.length} types de lien | ` +
          `matrice ${matrixMs.toFixed(2)} ms, ${matrix.groups.length} groupes, ${matrix.cells.flat().length} cellules\n`
        );
      }
    }
  }, 180000);

  it("la matrice coute en groupes, donc elle est bornee par la limite de groupes", () => {
    const small = makeDocument(400, 8, 400);
    const wide = makeDocument(400, 40, 400);
    expect(buildGroupMatrix(small).cells.flat().length).toBe(64);
    expect(buildGroupMatrix(wide).cells.flat().length).toBe(1600);
    // 40 groupes tiennent ; 300 n'entreraient pas (90 000 cellules dans le DOM).
    expect(buildGroupMatrix(wide).cells.flat().length).toBeLessThan(2500);
  });
});
