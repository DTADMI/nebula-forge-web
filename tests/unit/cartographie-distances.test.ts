import { describe, expect, it } from "vitest";
import { personDistances } from "@/lib/cartographie/view";
import type { ResolvedPerson } from "@/lib/cartographie/schema";

/**
 * Le tri par distance est une lecture de la carte sans canvas. Il doit etre
 * deterministe : deux personnes equidistantes ne peuvent pas changer d'ordre
 * entre deux rendus, sinon une capture ne prouve rien.
 */
function person(id: string, name: string): ResolvedPerson {
  return {
    id,
    name,
    group: "g",
    color: "#000000",
    shape: "circle",
    labelStyle: {
      size: 12,
      color: "#000000",
      bold: false,
      italic: false,
      uppercase: false,
      showSubtitle: false,
    },
  } as unknown as ResolvedPerson;
}

const people = [person("a", "Ada"), person("b", "Bruno"), person("c", "Claire"), person("d", "Denis")];
const positions = {
  a: { x: 0, y: 0, z: 0 },
  b: { x: 10, y: 0, z: 0 },
  c: { x: 10, y: 0, z: 0 },
  d: { x: 0, y: 30, z: 0 },
};

describe("personDistances", () => {
  it("trie de la plus proche a la plus lointaine, sans l'origine", () => {
    const result = personDistances(people, positions, "a");
    expect(result?.map((entry) => entry.person.id)).toEqual(["b", "c", "d"]);
    expect(result?.[0]?.distance).toBeCloseTo(10);
    expect(result?.[2]?.distance).toBeCloseTo(30);
  });

  it("departage deux distances egales par le nom, puis l'identifiant", () => {
    const result = personDistances(people, positions, "a");
    expect(result?.slice(0, 2).map((entry) => entry.person.name)).toEqual(["Bruno", "Claire"]);
    const swapped = personDistances(
      [person("c", "Claire"), person("b", "Bruno")],
      positions,
      "a"
    );
    expect(swapped?.map((entry) => entry.person.name)).toEqual(["Bruno", "Claire"]);
  });

  it("ne rend rien sans origine ou sans position connue", () => {
    expect(personDistances(people, positions, null)).toBeNull();
    expect(personDistances(people, positions, "inconnu")).toBeNull();
  });
});
