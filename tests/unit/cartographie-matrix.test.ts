import { describe, expect, it } from "vitest";
import { buildGroupMatrix, intensity } from "@/lib/cartographie/matrix";
import { resolveDocument } from "@/lib/cartographie/schema";

/**
 * La matrice repond a « qui relie qui », que la toile ne montre pas : deux groupes
 * peuvent avoir beaucoup de liens sans que ces liens aillent l'un vers l'autre.
 * Elle doit etre symetrique (un lien n'a pas de sens ici), exacte, et ne pas
 * inventer de case pour une personne sans groupe.
 */
function sample() {
  return resolveDocument({
    legend: {
      title: "Groupes",
      entries: [
        { id: "a", label: "Famille", color: "#c2410c", scope: "group" },
        { id: "b", label: "Travail", color: "#7c3aed", scope: "group" },
      ],
    },
    people: [
      { id: "a1", name: "Ada", group: "a" },
      { id: "a2", name: "Bruno", group: "a" },
      { id: "b1", name: "Claire", group: "b" },
      { id: "x1", name: "Sans groupe" },
    ],
    relations: [
      { from: "a1", to: "a2" },
      { from: "a1", to: "b1" },
      { from: "a2", to: "b1" },
      { from: "a1", to: "x1" },
    ],
  }).document;
}

describe("matrice d'adjacence", () => {
  it("compte les liens internes sur la diagonale", () => {
    const matrix = buildGroupMatrix(sample());
    const family = matrix.groups.findIndex((group) => group.id === "a");
    expect(matrix.cells[family]![family]).toBe(1);
  });

  it("est symetrique pour les liens entre groupes", () => {
    const matrix = buildGroupMatrix(sample());
    const family = matrix.groups.findIndex((group) => group.id === "a");
    const work = matrix.groups.findIndex((group) => group.id === "b");
    expect(matrix.cells[family]![work]).toBe(2);
    expect(matrix.cells[work]![family]).toBe(2);
  });

  it("donne une ligne aux personnes sans groupe declare, au lieu de les perdre", () => {
    const matrix = buildGroupMatrix(sample());
    expect(matrix.ungrouped).toBe(1);
    expect(matrix.groups.map((group) => group.id)).toContain("(sans groupe)");
  });

  it("donne l'effectif de chaque groupe et la valeur maximale", () => {
    const matrix = buildGroupMatrix(sample());
    expect(matrix.groups.map((group) => [group.id, group.people])).toEqual([
      ["a", 2],
      ["b", 1],
      ["(sans groupe)", 1],
    ]);
    expect(matrix.max).toBe(2);
  });

  it("n'invente pas d'intensite quand il n'y a aucun lien", () => {
    expect(intensity(0, 0)).toBe(0);
    expect(intensity(1, 2)).toBe(0.5);
    expect(intensity(3, 2)).toBe(1);
  });
});
