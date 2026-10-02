// @vitest-environment node
import { describe, it, expect } from "vitest";
import {
  collectGraveConcepts,
  assessGrave,
  announcedZone,
} from "../../scripts/audit-blog-pathos.mjs";

// Regression guard for the v2 grave-subject heuristic (NF-RCA-001).
// v1 counted "meurtre" and "meurtres" separately, matched substrings, doubled
// counts across FR + EN, and exempted any note with >= 2 keyword hits anywhere.
// It flagged 39 of 85 notes as solemn. v2 must stay below that and must not
// exempt a political essay that merely mentions grave words.

describe("collectGraveConcepts", () => {
  it("does not match inside another word (word boundaries)", () => {
    const { ids } = collectGraveConcepts("Le violon et la violence ordinaire.");
    expect(ids).not.toContain("sexual-violence");
  });

  it("counts a term family once", () => {
    const a = collectGraveConcepts("un meurtre, puis des meurtres, puis un meurtrier");
    const b = collectGraveConcepts("un meurtre");
    expect(a.score).toBe(b.score);
    expect(a.ids.filter((id: string) => id === "mass-atrocity")).toHaveLength(1);
  });
});

describe("assessGrave", () => {
  it("does not exempt an art essay that mentions fascism and murders", () => {
    const grave = assessGrave(
      "L'art transgressif est-il condamné à servir la droite ?",
      "On y parle de fascisme, de proto-fascistes, et de meurtres en série.",
    );
    expect(grave.solemn).toBe(false);
  });

  it("does not exempt a long analysis whose only grave words are in the body", () => {
    const grave = assessGrave(
      "À qui profite la maladie ?",
      "esclavage, génocide, guerres, colonialisme et impérialisme en arrière-plan.",
    );
    expect(grave.centralIds).toEqual([]);
    expect(grave.solemn).toBe(false);
  });

  it("exempts a genocide announced in the title", () => {
    const grave = assessGrave("Le génocide des Tutsi au Rwanda", "récit historique.");
    expect(grave.solemn).toBe(true);
    expect(grave.coreCentral).toBe(true);
  });

  it("exempts a feminicide post", () => {
    expect(assessGrave("Féminicides au Québec : compter les mortes", "").solemn).toBe(true);
  });

  it("exempts two political themes in the announced subject", () => {
    const grave = assessGrave("Colonialisme et guerre : la même logique", "");
    expect(grave.politicalCentral).toBeGreaterThanOrEqual(2);
    expect(grave.solemn).toBe(true);
  });

  it("does not exempt a single political theme in the title", () => {
    const grave = assessGrave("Le fascisme aujourd'hui", "Une analyse politique du fascisme.");
    expect(grave.solemn).toBe(false);
  });

  it("exempts a suicide topic announced in the excerpt", () => {
    // The excerpt belongs to the announced zone, so it is passed alongside the title.
    const grave = assessGrave(
      "Santé mentale et perte de sens\nÉpuisement, dépression, burn-out, suicide.",
      "corps",
    );
    expect(grave.solemn).toBe(true);
  });
});

describe("announcedZone", () => {
  it("extracts title and excerpt from frontmatter plus the body opening", () => {
    const fr = `---\ntitle: "Titre annoncé"\nexcerpt: "Résumé."\n---\n\nDébut du corps.`;
    const zone = announcedZone(fr, "English opening.");
    expect(zone).toContain("Titre annoncé");
    expect(zone).toContain("Résumé.");
    expect(zone).toContain("Début du corps.");
  });
});
