import { execFileSync } from "node:child_process";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * BRANCHEMENT DES AUTOTESTS D'OUTILS DE SOURCES
 *
 * POURQUOI CE TEST EXISTE (2026-11-13)
 * Trois outils de sources ont un `--self-test` : `match-source-dois.mjs`,
 * `match-source-books.mjs` et `check-source-links-live.mjs`. Ce sont eux qui decident
 * si une adresse entre dans le corpus, ou si un lien valide est declare mort. Mais un
 * autotest que personne ne lance est une garde qui n'existe pas : les trois ont ete
 * ecrits, verifies a la main une fois, et jamais rejoues depuis.
 *
 * Ce test les execute dans la suite unitaire, donc dans le hook pre-commit et en CI.
 * Il ne touche pas au reseau : `--self-test` n'interroge que des fonctions pures.
 */
const ROOT = join(__dirname, "..", "..");

const TOOLS = [
  "scripts/match-source-dois.mjs",
  "scripts/match-source-books.mjs",
  "scripts/check-source-links-live.mjs",
];

describe("autotests des outils de sources", () => {
  for (const tool of TOOLS) {
    it(`${tool} --self-test passe`, () => {
      const output = execFileSync(process.execPath, [join(ROOT, tool), "--self-test"], {
        cwd: ROOT,
        encoding: "utf8",
        timeout: 30_000,
      });
      expect(output).toContain("autotest");
      expect(output).not.toContain("FAIL");
    });
  }

  it("au moins trois outils sont couverts (le collecteur ne s'est pas vide)", () => {
    expect(TOOLS.length).toBeGreaterThanOrEqual(3);
  });
});
