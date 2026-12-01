#!/usr/bin/env node
// Regenere la reference de conformite du moteur (lib/souche/conformance/golden.json).
//
// A lancer UNIQUEMENT apres avoir decide qu'un changement de comportement est
// voulu : le fichier produit est la reference contre laquelle la suite de
// conformite compare. Le regenerer sans lire le diff revient a effacer la garde.
//
// Pourquoi passer par vitest et pas par node : le moteur est du TypeScript avec
// alias de chemins, et un test qui ecrit la reference est plus simple qu'un
// transpileur de plus. La variable d'environnement empeche que ce soit un effet de
// bord d'une execution normale.
import { execFileSync } from "node:child_process";

execFileSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "tests/unit/souche-parity.test.ts"], {
  stdio: "inherit",
  env: { ...process.env, NFW_UPDATE_SOUCHE_GOLDEN: "1" },
});
