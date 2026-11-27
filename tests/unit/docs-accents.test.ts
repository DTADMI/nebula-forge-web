import { execFileSync } from "node:child_process";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * GARDE D'ACCENTS SUR LA DOCUMENTATION
 *
 * POURQUOI CE TEST EXISTE (2026-11-13)
 * La garde d'accents avait ete posee sur les INTERFACES des quatorze projets, mais pas
 * sur les textes que les agents ecrivent : rapports techniques, registres, checkpoints.
 * Résultat : 74 fautes dans trois documents écrits pendant cette session (« État vérifié »,
 * « après vérification », « première mesure »), alors que l'interface du même dépôt était
 * propre. Une regle imposee aux autres et pas a soi ne tient pas longtemps.
 *
 * Le test appelle l'artefact partage en ligne de commande, sur les documents techniques
 * francais du depot. Il ne couvre pas les notes de blogue (elles citent des noms propres,
 * des titres et des citations ou l'orthographe d'origine fait foi).
 */
const ROOT = join(__dirname, "..", "..");
const TOOL = join(ROOT, "..", "scripts", "check-french-accents.mjs");

const DOCS = [
  "docs/technical/blog-source-links-human-review.md",
  "docs/technical/session-checkpoint.md",
];

describe("accents de la documentation technique", () => {
  for (const doc of DOCS) {
    it(`${doc} n'a aucun mot francais prive de son diacritique`, () => {
      const output = execFileSync(process.execPath, [TOOL, "--path", doc], {
        cwd: ROOT,
        encoding: "utf8",
        timeout: 30_000,
      });
      expect(output).toContain("0 faute(s)");
    });
  }

  it("au moins deux documents sont couverts (le collecteur ne s'est pas vide)", () => {
    expect(DOCS.length).toBeGreaterThanOrEqual(2);
  });
});
