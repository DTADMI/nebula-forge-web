import { describe, expect, it } from "vitest";

import { looksLikeEntry, parseSourceEntries } from "../../scripts/lib/source-entries.mjs";

describe("looksLikeEntry", () => {
  it("accepte une référence normale", () => {
    expect(looksLikeEntry("Giridharadas - Winners Take All (2018)")).toBe(true);
    expect(looksLikeEntry("INSEE")).toBe(true);
    expect(looksLikeEntry("Rapport 2023")).toBe(true);
  });

  it("refuse un fragment d'une seule lettre laissé par une abréviation", () => {
    expect(looksLikeEntry("e")).toBe(false);
    expect(looksLikeEntry("s)")).toBe(false);
    expect(looksLikeEntry("1re")).toBe(false);
  });
});

describe("parseSourceEntries", () => {
  it("découpe sur le point médian entouré d'espaces", () => {
    const footer = " : Auteur A, *Titre* (2001) · Auteur B, *Titre 2* (2002)";
    expect(parseSourceEntries(footer)).toEqual(["Auteur A, *Titre* (2001)", "Auteur B, *Titre 2* (2002)"]);
  });

  it("ne casse pas l'écriture inclusive, qui utilise le même caractère", () => {
    // Régression du 2026-11-13 : « résident·e·s » était coupé en `résident`, `e`, `s`.
    const footer = " : Gouvernement, *Taxe* (99 % des résident·e·s exempté·e·s) · Institut, *Rapport*";
    const entries = parseSourceEntries(footer);
    expect(entries).toHaveLength(2);
    expect(entries[0]).toContain("résident·e·s exempté·e·s");
  });

  it("ignore les fragments vides ou d'une seule lettre", () => {
    const footer = " : · · Auteur A, *Titre* (2001) · e · s)";
    expect(parseSourceEntries(footer)).toEqual(["Auteur A, *Titre* (2001)"]);
  });

  it("retourne un tableau vide pour un pied vide", () => {
    expect(parseSourceEntries("")).toEqual([]);
  });
});
