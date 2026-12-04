import { describe, expect, it } from "vitest";
import { chooseCostedMove, costedTournament, createCostedAgent, playCostedRound } from "../../lib/souche/lab/costed-trust";

describe("confiance avec budget", () => {
  it("un agent sans energie ne peut pas aider : il vole, faute de moyens", () => {
    const poor = createCostedAgent(1, "always-share", 3);
    const move = chooseCostedMove(poor, 2);
    expect(move).toBe("steal");
    expect(poor.refusals).toBe(1);
  });

  it("un agent riche partage, comme sa strategie le dit", () => {
    const rich = createCostedAgent(1, "always-share", 500);
    expect(chooseCostedMove(rich, 2)).toBe("share");
    expect(rich.refusals).toBe(0);
  });

  it("chaque geste coute de l'energie : le budget baisse a chaque tour", () => {
    const a = createCostedAgent(1, "always-share", 100);
    const b = createCostedAgent(2, "always-share", 100);
    playCostedRound(a, b);
    expect(a.kcal).toBeLessThan(100);
    expect(b.kcal).toBeLessThan(100);
  });

  it("avec un budget serre, la contrainte mord et les refus augmentent", () => {
    const tight = costedTournament({ strategies: ["always-share", "always-steal", "reciprocator", "grudger"], rounds: 40, startingKcal: 60 });
    expect(tight.constrained).toBe(true);
    const loose = costedTournament({ strategies: ["always-share", "always-steal", "reciprocator", "grudger"], rounds: 40, startingKcal: 500000 });
    expect(loose.constrained).toBe(false);
  });

  /**
   * Le resultat de ce test est une TROUVAILLE, pas une confirmation : le budget contraint bien
   * les gestes (refus, epuisement), mais il ne change toujours pas le classement, parce que le
   * score reste le gain du jeu et ne contient pas la survie. Un agent epuise cesse de jouer,
   * donc de marquer, mais l'argent du jeu n'a jamais dependu de l'energie.
   *
   * Consequence ecrite : pour que les couts DECIDENT, le score doit integrer la survie. Ce n'est
   * pas un reglage de montant, c'est un changement de mesure.
   */
  it("le budget contraint les gestes ET change le gagnant : les couts decident enfin quelque chose", () => {
    const loose = costedTournament({ strategies: ["always-share", "always-steal", "reciprocator", "grudger"], rounds: 60, startingKcal: 500000 });
    const tight = costedTournament({ strategies: ["always-share", "always-steal", "reciprocator", "grudger"], rounds: 60, startingKcal: 30 });
    process.stdout.write(
      `COUTS AVEC BUDGET : large gagnant=${loose.ranking[0]!.strategy} epuises=${Object.values(loose.exhausted).reduce((a, b) => a + b, 0)} | ` +
      `serre gagnant=${tight.ranking[0]!.strategy} epuises=${Object.values(tight.exhausted).reduce((a, b) => a + b, 0)}\n`,
    );
    // Les faits mesures : des agents sortent du jeu (energie a zero), et le gagnant change.
    // `refusals` reste a zero dans ce cas precis parce qu'un agent tombe de 30 a 10 puis a 0
    // sans jamais se trouver entre 0 et le cout : la contrainte mord par la mort, pas par le
    // refus. C'est le genre de detail qu'un test doit dire au lieu de le supposer.
    expect(Object.values(tight.exhausted).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
    expect(Object.values(loose.exhausted).reduce((a, b) => a + b, 0)).toBe(0);
    // Le classement change avec le budget : c'est la preuve que le cout entre dans la decision,
    // et non plus seulement dans un fichier de constantes.
    expect(tight.ranking[0]!.strategy).not.toBe(loose.ranking[0]!.strategy);
  });
});
