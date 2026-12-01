import { describe, expect, it } from "vitest";
import { resolveDocument } from "@/lib/cartographie/schema";
import { buildTrends } from "@/lib/cartographie/trends";

/**
 * Les tendances repondent a des questions, pas a un format : ou sont les gens,
 * est-ce que ca circule entre groupes, qui est central, qui est isole, quels liens
 * dominent. Chaque test verifie une reponse.
 */
function sample() {
  return resolveDocument({
    legend: {
      title: "Legende",
      entries: [
        { id: "famille", label: "Famille", color: "#c2410c", scope: "group" },
        { id: "travail", label: "Travail", color: "#7c3aed", scope: "group" },
        { id: "filiation", label: "Filiation", color: "#047857", scope: "relation" },
      ],
    },
    people: [
      { id: "a", name: "Ada", group: "famille" },
      { id: "b", name: "Bruno", group: "famille" },
      { id: "c", name: "Claire", group: "travail" },
      { id: "d", name: "Denis", group: "travail" },
      { id: "e", name: "Elise", group: "travail" },
      { id: "f", name: "Fanny" },
    ],
    relations: [
      { from: "a", to: "b", kind: "filiation" },
      { from: "a", to: "c", kind: "filiation" },
      { from: "a", to: "d", kind: "filiation" },
    ],
  }).document;
}

describe("buildTrends", () => {
  it("repartit les personnes par groupe, du plus grand au plus petit", () => {
    const trends = buildTrends(sample());
    expect(trends.groups.map((group) => [group.id, group.people])).toEqual([
      ["travail", 3],
      ["famille", 2],
      ["(sans groupe)", 1],
    ]);
  });

  it("compte les liens internes et sortants de chaque groupe", () => {
    const trends = buildTrends(sample());
    const famille = trends.groups.find((group) => group.id === "famille")!;
    const travail = trends.groups.find((group) => group.id === "travail")!;
    expect(famille.internalLinks).toBe(1);
    // Un lien croise compte pour les deux groupes concernes : sinon le groupe
    // d'arrivee paraitrait sans aucun lien vers l'exterieur.
    expect(famille.externalLinks).toBe(2);
    expect(travail.internalLinks).toBe(0);
    expect(travail.externalLinks).toBe(2);
  });

  it("mesure la part des liens qui traversent deux groupes", () => {
    expect(buildTrends(sample()).crossingShare).toBeCloseTo(2 / 3);
  });

  it("nomme la personne la plus liee et compte les isoles", () => {
    const trends = buildTrends(sample());
    expect(trends.busiest).toEqual({ id: "a", name: "Ada", degree: 3 });
    expect(trends.isolated).toBe(2); // Elise et Fanny
  });

  it("classe la composition des liens et ne divise pas par zero", () => {
    const trends = buildTrends(sample());
    expect(trends.kinds[0]).toMatchObject({ id: "filiation", count: 3 });
    const empty = resolveDocument({ people: [{ id: "a", name: "Ada" }], relations: [] }).document;
    expect(buildTrends(empty).crossingShare).toBe(0);
    expect(buildTrends(empty).kinds).toEqual([]);
  });
});
