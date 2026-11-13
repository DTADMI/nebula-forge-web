import { describe, expect, it } from "vitest";

import { analyseStance, bodyOf, isSupported, parseStanceDeclarations } from "../../scripts/lib/blog-stance.mjs";

const markers = {
  materialist: /\b(classe|capital|exploitation)\b/i,
  antiImp: /\b(colonisation|impérialisme)\b/i,
  nonWestern: /\b(Inde|Japon|Bengale)\b/i,
  historical: /\b(XIXe|1871)\b/i,
  debunk: /Ce qu'on nous dit/,
};

const note = (frontmatter: string, body: string) => `---\nid: test\n${frontmatter}---\n\n${body}\n`;

describe("parseStanceDeclarations", () => {
  it("lit un bloc stance indenté", () => {
    const text = note('stance:\n  materialiste: "Kousser 1974"\n  horsOccident: "Punjab"\n', "corps");
    expect(parseStanceDeclarations(text)).toEqual({ materialiste: "Kousser 1974", horsOccident: "Punjab" });
  });

  it("ignore le frontmatter sans stance", () => {
    expect(parseStanceDeclarations(note("", "corps"))).toEqual({});
  });

  it("ne lit pas un stance qui n'est pas dans le frontmatter", () => {
    expect(parseStanceDeclarations("stance:\n  materialiste: x\n")).toEqual({});
  });
});

describe("bodyOf", () => {
  it("retire le frontmatter", () => {
    expect(bodyOf(note("", "le corps"))).toContain("le corps");
    expect(bodyOf(note("", "le corps"))).not.toContain("id: test");
  });
});

describe("isSupported", () => {
  it("accepte une référence présente", () => {
    expect(isSupported("la famine de 1770 au Bengale", "Bengale")).toBe(true);
  });

  it("refuse une référence absente et une référence trop courte", () => {
    expect(isSupported("la famine de 1770 au Bengale", "Punjab")).toBe(false);
    expect(isSupported("la famine de 1770 au Bengale", "177")).toBe(false);
    expect(isSupported("la famine de 1770 au Bengale", "")).toBe(false);
  });
});

describe("analyseStance", () => {
  it("retombe sur le lexique sans déclaration", () => {
    const { cover, unsupported } = analyseStance(note("", "l'exploitation et la colonisation en Inde au XIXe siècle"), markers);
    expect(cover.materialiste).toBe(true);
    expect(cover.antiImperialiste).toBe(true);
    expect(cover.horsOccident).toBe(true);
    expect(cover.historique).toBe(true);
    expect(unsupported).toEqual([]);
  });

  it("accepte une déclaration appuyée par le corps", () => {
    const text = note('stance:\n  horsOccident: "Bengale"\n', "la famine du Bengale");
    const { cover, unsupported } = analyseStance(text, markers);
    expect(cover.horsOccident).toBe(true);
    expect(unsupported).toEqual([]);
  });

  it("signale une déclaration non appuyée et ne couvre pas la dimension", () => {
    const text = note('stance:\n  horsOccident: "Punjab"\n', "un texte sans le mot déclaré");
    const { cover, unsupported } = analyseStance(text, markers);
    expect(cover.horsOccident).toBe(false);
    expect(unsupported).toEqual(["horsOccident"]);
  });

  it("respecte une déclaration vide comme absence assumée", () => {
    const text = note('stance:\n  horsOccident: ""\n', "un texte qui parle de l'Inde");
    const { cover, unsupported } = analyseStance(text, markers);
    expect(cover.horsOccident).toBe(false);
    expect(unsupported).toEqual([]);
  });

  it("garde le marqueur lexical quand la déclaration porte sur une autre dimension", () => {
    const text = note('stance:\n  historique: "1871"\n', "l'exploitation en Inde en 1871");
    const { cover } = analyseStance(text, markers);
    expect(cover.materialiste).toBe(true);
    expect(cover.historique).toBe(true);
  });
});
