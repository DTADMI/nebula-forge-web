import { describe, expect, it } from "vitest";

import {
  SAMPLE_DOCUMENT,
  emptyDocument,
  resolveDocument,
} from "../../lib/cartographie/schema";

/**
 * Le resolseur est le seul endroit ou les valeurs par defaut s'appliquent. S'il se
 * trompe, toutes les sorties se trompent en meme temps (canvas, tableau, export),
 * et aucune relecture d'ecran ne le verrait. D'ou ces tests sur les quatre regles
 * qui fabriquent le document affiche.
 */
describe("resolution du document de cartographie", () => {
  it("applique la couleur et la forme du groupe", () => {
    const { document } = resolveDocument({
      legend: {
        entries: [{ id: "vivants", label: "Vivants", color: "#123456", shape: "hexagon", scope: "group" }],
      },
      people: [{ id: "a", name: "Ada", group: "vivants" }],
    });

    expect(document.people[0].color).toBe("#123456");
    expect(document.people[0].shape).toBe("hexagon");
  });

  it("laisse une couleur explicite gagner sur celle du groupe", () => {
    const { document } = resolveDocument({
      legend: { entries: [{ id: "vivants", label: "Vivants", color: "#123456", scope: "group" }] },
      people: [{ id: "a", name: "Ada", group: "vivants", color: "#ff0000" }],
    });

    expect(document.people[0].color).toBe("#ff0000");
  });

  it("garde la premiere fiche quand un identifiant est en double, et le signale", () => {
    const { document, problems } = resolveDocument({
      people: [
        { id: "a", name: "Premiere" },
        { id: "a", name: "Seconde" },
      ],
    });

    expect(document.people).toHaveLength(1);
    expect(document.people[0].name).toBe("Premiere");
    expect(problems.join(" ")).toContain("double");
  });

  it("retire une relation dont une extremite est inconnue, et le signale", () => {
    const { document, problems } = resolveDocument({
      people: [{ id: "a", name: "Ada" }],
      relations: [{ from: "a", to: "fantome", label: "mere de" }],
    });

    expect(document.relations).toHaveLength(0);
    expect(problems.join(" ")).toContain("inconnue");
  });

  it("retire une relation reflexive", () => {
    const { document, problems } = resolveDocument({
      people: [{ id: "a", name: "Ada" }],
      relations: [{ from: "a", to: "a" }],
    });

    expect(document.relations).toHaveLength(0);
    expect(problems.join(" ")).toContain("reflexif");
  });

  it("cree l'entree de legende manquante d'un type de lien", () => {
    const { document, problems } = resolveDocument({
      people: [
        { id: "a", name: "Ada" },
        { id: "b", name: "Bruno" },
      ],
      relations: [{ from: "a", to: "b", kind: "filiation", label: "mere de" }],
    });

    const entry = document.legend.entries.find((candidate) => candidate.id === "filiation");
    expect(entry).toBeDefined();
    expect(document.relations[0].color).toBe(entry?.color);
    expect(problems.join(" ")).toContain("filiation");
  });

  it("refuse un document invalide sans inventer de personnes", () => {
    const { document, problems } = resolveDocument({ people: [] });

    expect(document.people).toHaveLength(0);
    expect(problems.length).toBeGreaterThan(0);
  });

  it("choisit la premiere personne comme racine quand la racine declaree n'existe pas", () => {
    const { document } = resolveDocument({
      root: "inconnue",
      people: [
        { id: "a", name: "Ada" },
        { id: "b", name: "Bruno" },
      ],
    });

    expect(document.root).toBe("a");
  });

  it("le document d'exemple se resout sans aucun probleme", () => {
    const { document, problems } = resolveDocument(SAMPLE_DOCUMENT);

    expect(problems).toEqual([]);
    expect(document.people.length).toBeGreaterThan(0);
    expect(document.relations.length).toBeGreaterThan(0);
    expect(document.legend.entries.length).toBeGreaterThan(0);
  });

  it("refuse un document au-dela du plafond dur, en nommant le chiffre et le remede", () => {
    const people = Array.from({ length: 1201 }, (_, index) => ({ id: `p${index}`, name: `P${index}` }));
    const { document, problems } = resolveDocument({ people });

    expect(document.people).toHaveLength(0);
    expect(problems.join(" ")).toContain("1201");
    expect(problems.join(" ")).toContain("1200 au maximum");
    expect(problems.join(" ")).toContain("regroupez");
    // Le refus porte la mesure qui le justifie, pas un « trop gros » muet.
    expect(problems.join(" ")).toContain("413 ms");
  });

  it("accepte 600 personnes : le detail n'est plus disponible, le document si", () => {
    const people = Array.from({ length: 600 }, (_, index) => ({ id: `p${index}`, name: `P${index}` }));
    const { document, problems } = resolveDocument({ people });

    // C'est le coeur de la doctrine : au-dela du detail, on ne refuse pas le
    // document, on change de mode (Tendances, decide par l'interface).
    expect(problems).toHaveLength(0);
    expect(document.people).toHaveLength(600);
  });

  it("refuse un document au-dela du plafond de liens", () => {
    const relations = Array.from({ length: 2001 }, () => ({ from: "a", to: "b" }));
    const { document, problems } = resolveDocument({
      people: [
        { id: "a", name: "Ada" },
        { id: "b", name: "Bruno" },
      ],
      relations,
    });

    expect(document.relations).toHaveLength(0);
    expect(problems.join(" ")).toContain("2000 au maximum");
  });

  it("un document vide reste vide et sans racine", () => {
    const document = emptyDocument();

    expect(document.people).toEqual([]);
    expect(document.root).toBeUndefined();
  });
});
