import { describe, expect, it } from "vitest";

import {
  detectFormat,
  parseCartographie,
  serializeDocument,
  splitCsvLine,
} from "../../lib/cartographie/parse";

/**
 * L'import est la porte d'entree de la fonctionnalite : un fichier accepte mais
 * mal compris produit une carte fausse, sans erreur visible. Ces tests fixent le
 * format de chaque entree et, surtout, le fait qu'un aller-retour export puis
 * import redonne le meme document.
 */
describe("detection du format", () => {
  it("reconnait l'extension quand elle est fournie", () => {
    expect(detectFormat("n importe quoi", "carte.csv")).toBe("csv");
    expect(detectFormat("n importe quoi", "carte.yml")).toBe("yaml");
    expect(detectFormat("n importe quoi", "carte.json")).toBe("json");
  });

  it("reconnait le JSON par son accolade d'ouverture", () => {
    expect(detectFormat('{"people": []}')).toBe("json");
  });

  it("reconnait le CSV par son entete from/to", () => {
    expect(detectFormat("from,to,label\nada,bruno,mere de")).toBe("csv");
  });

  it("reconnait le YAML par sa cle suivie de deux-points", () => {
    expect(detectFormat("people:\n  - id: ada")).toBe("yaml");
  });

  it("refuse un contenu qui n'est aucun des trois", () => {
    expect(detectFormat("bonjour tout le monde")).toBe("inconnu");
  });
});

describe("decoupage CSV", () => {
  it("respecte les guillemets et les virgules qu'ils contiennent", () => {
    expect(splitCsvLine('ada,bruno,"mere de, et tutrice"')).toEqual([
      "ada",
      "bruno",
      "mere de, et tutrice",
    ]);
  });

  it("restitue un guillemet double echappe", () => {
    expect(splitCsvLine('a,b,"il a dit ""bonjour"""')).toEqual(["a", "b", 'il a dit "bonjour"']);
  });
});

describe("import JSON et YAML", () => {
  it("lit un document JSON complet", () => {
    const result = parseCartographie(
      JSON.stringify({
        title: "Famille",
        people: [
          { id: "a", name: "Ada" },
          { id: "b", name: "Bruno" },
        ],
        relations: [{ from: "a", to: "b", label: "mere de" }],
      })
    );

    expect(result.format).toBe("json");
    expect(result.ok).toBe(true);
    expect(result.document.title).toBe("Famille");
    expect(result.document.relations).toHaveLength(1);
  });

  it("lit le meme document en YAML", () => {
    const result = parseCartographie(
      [
        "people:",
        "  - id: a",
        "    name: Ada",
        "  - id: b",
        "    name: Bruno",
        "relations:",
        "  - from: a",
        "    to: b",
        "    label: mere de",
      ].join("\n")
    );

    expect(result.format).toBe("yaml");
    expect(result.ok).toBe(true);
    expect(result.document.people).toHaveLength(2);
  });

  it("accepte une liste de personnes nue", () => {
    const result = parseCartographie("- id: a\n  name: Ada");

    expect(result.ok).toBe(true);
    expect(result.document.people[0].name).toBe("Ada");
  });

  it("signale un JSON illisible au lieu de renvoyer une carte vide en silence", () => {
    const result = parseCartographie('{"people": [}');

    expect(result.ok).toBe(false);
    expect(result.problems.length).toBeGreaterThan(0);
  });
});

describe("import CSV", () => {
  it("deduit les personnes des extremites et accepte les alias de colonnes", () => {
    const result = parseCartographie(
      ["de,vers,libelle,type", "ada,bruno,mere de,filiation", "bruno,dany,pere de,filiation"].join("\n")
    );

    expect(result.format).toBe("csv");
    expect(result.ok).toBe(true);
    expect(result.document.people.map((person) => person.id).sort()).toEqual(["ada", "bruno", "dany"]);
    expect(result.document.relations).toHaveLength(2);
    expect(result.document.relations[0].label).toBe("mere de");
  });

  it("refuse un CSV sans colonnes from et to, avec un message qui dit quoi faire", () => {
    const result = parseCartographie("nom,age\nada,30");

    expect(result.ok).toBe(false);
    expect(result.problems.join(" ")).toContain("from");
  });

  it("ignore une ligne incomplete en la signalant", () => {
    const result = parseCartographie("from,to,label\nada,,mere de\nada,bruno,mere de");

    expect(result.document.relations).toHaveLength(1);
    expect(result.problems.join(" ")).toContain("ligne 2");
  });
});

describe("aller-retour export puis import", () => {
  const source = parseCartographie(
    JSON.stringify({
      title: "Aller-retour",
      legend: { entries: [{ id: "filiation", label: "Filiation", color: "#c2410c", scope: "relation" }] },
      people: [
        { id: "a", name: "Ada", group: "vivants" },
        { id: "b", name: "Bruno", group: "vivants" },
      ],
      relations: [{ from: "a", to: "b", label: "mere de", kind: "filiation" }],
    })
  ).document;

  it("conserve les personnes et les liens en JSON", () => {
    const again = parseCartographie(serializeDocument(source, "json"));

    expect(again.document.people.map((person) => person.id)).toEqual(["a", "b"]);
    expect(again.document.relations[0].kind).toBe("filiation");
    expect(again.document.relations[0].label).toBe("mere de");
  });

  it("conserve les personnes et les liens en YAML", () => {
    const again = parseCartographie(serializeDocument(source, "yaml"));

    expect(again.format).toBe("yaml");
    expect(again.document.people).toHaveLength(2);
  });

  it("conserve les liens en CSV", () => {
    const again = parseCartographie(serializeDocument(source, "csv"));

    expect(again.format).toBe("csv");
    expect(again.document.relations).toHaveLength(1);
    expect(again.document.relations[0].from).toBe("a");
  });
});

describe("plafonds d'import", () => {
  const document = JSON.stringify({
    people: [{ id: "a", name: "Ada" }],
  });

  it("refuse un fichier trop volumineux avant de l'analyser, en nommant la taille", () => {
    const result = parseCartographie(document, "carte.json", { bytes: 9 * 1024 * 1024 });

    expect(result.ok).toBe(false);
    expect(result.problems.join(" ")).toContain("Mo");
    expect(result.problems.join(" ")).toContain("au maximum");
  });

  it("accepte un fichier de taille normale", () => {
    expect(parseCartographie(document, "carte.json", { bytes: 2_000 }).ok).toBe(true);
  });

  it("refuse un CSV qui depasse le plafond de lignes, avant de le convertir", () => {
    const header = "from,to";
    const rows = Array.from({ length: 2001 }, (_, index) => `p${index},p${index + 1}`);
    const result = parseCartographie([header, ...rows].join("\n"), "carte.csv");

    expect(result.ok).toBe(false);
    expect(result.problems.join(" ")).toContain("2000 au maximum");
  });
});
