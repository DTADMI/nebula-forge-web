import { describe, expect, it } from "vitest";

import { nodeRadiusFor, project } from "../../lib/cartographie/layout";
import { resolveDocument } from "../../lib/cartographie/schema";
import {
  EMPTY_FILTERS,
  aggregateByGroup,
  computeStats,
  filterMap,
  groupOptions,
  hitTestPerson,
  hitTestRelation,
  kindOptions,
  limitMap,
  mergeParallelRelations,
  neighbourhood,
  normalize,
  shouldSuggestAggregation,
} from "../../lib/cartographie/view";

/**
 * Filtres, compteurs et survol : ce sont les regles que la toile ET le tableau
 * doivent tenir ensemble. Un filtre applique au canvas mais oublie par le tableau
 * ferait lire deux documents differents sur la meme page.
 */
const raw = {
  legend: {
    title: "Legende",
    entries: [
      { id: "filiation", label: "Filiation", color: "#c2410c", scope: "relation" },
      { id: "alliance", label: "Alliance", color: "#7c3aed", scope: "relation" },
      { id: "vivants", label: "Vivants", color: "#2563eb", scope: "group" },
      { id: "disparus", label: "Disparus", color: "#4b5563", scope: "group" },
    ],
  },
  people: [
    { id: "ada", name: "Ada", subtitle: "1910-1992", group: "disparus", notes: "fonde la lignee" },
    { id: "bruno", name: "Bruno", group: "disparus" },
    { id: "elise", name: "Élise", group: "vivants" },
    { id: "farid", name: "Farid", group: "vivants" },
  ],
  relations: [
    { from: "ada", to: "bruno", label: "mere de", kind: "filiation" },
    { from: "ada", to: "elise", label: "mere de", kind: "filiation" },
    { from: "elise", to: "farid", label: "tutrice", kind: "alliance" },
    { from: "bruno", to: "farid" },
  ],
};

const { document } = resolveDocument(raw);

describe("normalisation de la recherche", () => {
  it("ignore les accents et la casse", () => {
    expect(normalize("Élise")).toBe("elise");
    expect(normalize("  FARID ")).toBe("farid");
  });
});

describe("filtrage", () => {
  it("trouve une personne dont le nom porte un accent, sans accent dans la requete", () => {
    const filtered = filterMap(document, { ...EMPTY_FILTERS, query: "elise" });

    expect(filtered.people.map((person) => person.id)).toEqual(["elise"]);
    expect(filtered.queryActive).toBe(true);
  });

  it("cherche aussi dans le sous-titre, le groupe et les notes", () => {
    expect(filterMap(document, { ...EMPTY_FILTERS, query: "1992" }).people).toHaveLength(1);
    expect(filterMap(document, { ...EMPTY_FILTERS, query: "vivants" }).people).toHaveLength(2);
    expect(filterMap(document, { ...EMPTY_FILTERS, query: "lignee" }).people).toHaveLength(1);
  });

  it("retire les liens dont une extremite est masquee", () => {
    const filtered = filterMap(document, { ...EMPTY_FILTERS, hiddenPeople: ["ada"] });

    expect(filtered.people.map((person) => person.id)).toEqual(["bruno", "elise", "farid"]);
    expect(filtered.relations.some((relation) => relation.from === "ada")).toBe(false);
    // Il reste les deux liens dont aucune extremite n'est masquee.
    expect(filtered.relations).toHaveLength(2);
  });

  it("retire les liens d'un type decoche", () => {
    const filtered = filterMap(document, { ...EMPTY_FILTERS, hiddenKinds: ["filiation"] });

    expect(filtered.relations.every((relation) => relation.kind !== "filiation")).toBe(true);
    expect(filtered.people).toHaveLength(4); // les personnes restent
  });

  it("une recherche sans resultat ne renvoie personne plutot qu'une carte trompeuse", () => {
    const filtered = filterMap(document, { ...EMPTY_FILTERS, query: "zzz" });

    expect(filtered.people).toHaveLength(0);
    expect(filtered.relations).toHaveLength(0);
    expect(filtered.matchedCount).toBe(0);
  });
});

describe("plafond d'affichage", () => {
  it("garde les personnes les plus liees d'abord, dans un ordre stable", () => {
    const limited = limitMap(filterMap(document, EMPTY_FILTERS), 3);

    expect(limited.people).toHaveLength(3);
    expect(limited.truncated).toBe(true);
    // ada (3 liens) puis elise (3) puis bruno (2) : les degres separent les premiers
    expect(limited.people[0].id).toBe("ada");
    expect(limited.relations.every((relation) => limited.people.some((person) => person.id === relation.from))).toBe(true);
  });

  it("n'annonce aucune coupe quand le document tient", () => {
    const limited = limitMap(filterMap(document, EMPTY_FILTERS), 50);

    expect(limited.truncated).toBe(false);
    expect(limited.people).toHaveLength(4);
  });
});

describe("statistiques", () => {
  it("compte ce qui est visible, ce qui est masque, et le zoom", () => {
    const filtered = filterMap(document, { ...EMPTY_FILTERS, hiddenPeople: ["ada"] });
    const stats = computeStats(document, filtered, 1.25, false);

    expect(stats.totalPeople).toBe(4);
    expect(stats.visiblePeople).toBe(3);
    expect(stats.hiddenPeople).toBe(1);
    expect(stats.totalRelations).toBe(4);
    expect(stats.visibleRelations).toBe(2);
    expect(stats.zoomPercent).toBe(125);
  });
});

describe("voisinage", () => {
  it("contient la personne et ses voisines, sans les autres", () => {
    const ids = neighbourhood(document, "ada");

    expect([...ids].sort()).toEqual(["ada", "bruno", "elise"]);
  });

  it("est vide sans selection", () => {
    expect(neighbourhood(document, null).size).toBe(0);
  });
});

describe("options de filtre", () => {
  it("compte les types de liens et reprend leur libelle de legende", () => {
    const kinds = kindOptions(document);
    const filiation = kinds.find((kind) => kind.id === "filiation");

    expect(filiation?.label).toBe("Filiation");
    expect(filiation?.count).toBe(2);
    expect(filiation?.color).toBe("#c2410c");
  });

  it("compte les groupes et reprend leur couleur", () => {
    const groups = groupOptions(document);
    const vivants = groups.find((group) => group.id === "vivants");

    expect(vivants?.count).toBe(2);
    expect(vivants?.color).toBe("#2563eb");
  });
});

describe("test de survol", () => {
  const positions = {
    ada: { x: -100, y: 0, z: 0 },
    bruno: { x: 100, y: 0, z: 0 },
  };
  const base = {
    people: document.people.filter((person) => person.id === "ada" || person.id === "bruno"),
    positions,
    rotation: { x: 0, y: 0 },
    zoom: 1,
    width: 800,
    height: 600,
    offset: { x: 0, y: 0 },
    nodeSize: 22,
  };

  it("trouve le noeud sous le curseur", () => {
    const point = project(positions.ada, base.rotation, base.zoom, base.width, base.height);

    expect(hitTestPerson({ ...base, point: { x: point.x, y: point.y } })).toBe("ada");
  });

  it("vise exactement la tache dessinee, ni plus ni moins", () => {
    const at = project(positions.ada, base.rotation, base.zoom, base.width, base.height);
    const radius = nodeRadiusFor(at.scale, base.nodeSize);

    expect(hitTestPerson({ ...base, point: { x: at.x, y: at.y - radius + 0.5 } })).toBe("ada");
    expect(hitTestPerson({ ...base, point: { x: at.x, y: at.y - radius - 4 } })).toBeNull();
  });

  it("ne trouve rien loin des noeuds", () => {
    expect(hitTestPerson({ ...base, point: { x: 5, y: 5 } })).toBeNull();
  });

  it("trouve le lien au milieu du segment", () => {
    const from = project(positions.ada, base.rotation, base.zoom, base.width, base.height);
    const to = project(positions.bruno, base.rotation, base.zoom, base.width, base.height);
    const relations = document.relations.filter(
      (relation) =>
        (relation.from === "ada" && relation.to === "bruno") ||
        (relation.from === "bruno" && relation.to === "ada")
    );

    const hit = hitTestRelation(
      { ...base, point: { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 } },
      relations
    );

    expect(hit?.from).toBe("ada");
  });

  it("donne la priorite au noeud quand le clic tombe sur un noeud et un lien", () => {
    const from = project(positions.ada, base.rotation, base.zoom, base.width, base.height);

    expect(
      hitTestRelation({ ...base, point: { x: from.x, y: from.y } }, document.relations)
    ).toBeNull();
  });
});

describe("compression des liens paralleles", () => {
  const base = { color: "#000", lineStyle: "solid" as const, direction: "forward" as const, weight: 1 };

  it("dessine un seul trait pour deux liens de meme sens, avec leur nombre", () => {
    const merged = mergeParallelRelations([
      { ...base, from: "a", to: "b", label: "mere de" },
      { ...base, from: "a", to: "b", label: "mere de" },
    ]);

    expect(merged).toHaveLength(1);
    expect(merged[0].parallel).toBe(2);
    expect(merged[0].label).toBe("mere de");
  });

  it("rend la direction double quand les deux sens existent", () => {
    const merged = mergeParallelRelations([
      { ...base, from: "a", to: "b" },
      { ...base, from: "b", to: "a" },
    ]);

    expect(merged).toHaveLength(1);
    expect(merged[0].direction).toBe("both");
  });

  it("efface le libelle quand les liens ne disent pas la meme chose", () => {
    const merged = mergeParallelRelations([
      { ...base, from: "a", to: "b", label: "mere de" },
      { ...base, from: "a", to: "b", label: "tutrice" },
    ]);

    // Deux libelles differents ne peuvent pas tenir sur un seul trait : on garde le
    // nombre et on laisse le tableau dire le detail.
    expect(merged[0].parallel).toBe(2);
    expect(merged[0].label).toBeUndefined();
  });

  it("laisse intacts les liens qui ne partagent pas leurs extremites", () => {
    const merged = mergeParallelRelations([
      { ...base, from: "a", to: "b" },
      { ...base, from: "a", to: "c" },
    ]);

    expect(merged).toHaveLength(2);
  });
});

describe("regroupement par groupe", () => {
  const aggregated = aggregateByGroup(document);

  it("remplace les personnes groupees par un noeud par groupe", () => {
    expect(aggregated.people.map((person) => person.id).sort()).toEqual([
      "group:disparus",
      "group:vivants",
    ]);
  });

  it("ecrit sur le noeud le nombre de personnes et de liens internes", () => {
    const vivants = aggregated.people.find((person) => person.id === "group:vivants");
    const disparus = aggregated.people.find((person) => person.id === "group:disparus");

    expect(vivants?.name).toBe("Vivants (2)");
    expect(vivants?.subtitle).toBe("2 personnes, 1 liens internes");
    expect(disparus?.subtitle).toBe("2 personnes, 1 liens internes");
  });

  it("ne dessine aucun lien interne, et compresse les liens entre groupes", () => {
    expect(aggregated.relations).toHaveLength(1);
    expect(aggregated.relations[0].from).not.toBe(aggregated.relations[0].to);
    expect(aggregated.relations[0].parallel).toBe(2);
  });

  it("garde les personnes sans groupe telles quelles", () => {
    const { document: withOrphan } = resolveDocument({
      people: [
        { id: "a", name: "Ada", group: "g1" },
        { id: "b", name: "Bruno" },
      ],
      relations: [{ from: "a", to: "b" }],
    });
    const result = aggregateByGroup(withOrphan);

    expect(result.people.map((person) => person.id).sort()).toEqual(["b", "group:g1"]);
    expect(result.relations).toHaveLength(1);
  });

  it("propose le regroupement seulement au-dela du seuil", () => {
    expect(shouldSuggestAggregation(20)).toBe(false);
    expect(shouldSuggestAggregation(200)).toBe(true);
  });
});

describe("filtre de groupe (accordeon)", () => {
  it("isole les personnes d'un groupe", () => {
    const filtered = filterMap(document, { ...EMPTY_FILTERS, group: "vivants" });

    expect(filtered.people.map((person) => person.id).sort()).toEqual(["elise", "farid"]);
    expect(filtered.relations).toHaveLength(1); // elise -> farid
  });

  it("sans groupe choisi, tout le monde reste visible", () => {
    expect(filterMap(document, EMPTY_FILTERS).people).toHaveLength(4);
  });
});
