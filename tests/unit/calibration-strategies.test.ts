import { describe, expect, it } from "vitest";
import { tournament } from "../../lib/souche/lab/trust";

/**
 * CALIBRATION DES STRATEGIES, critere de la simulation publique des prix : « aucune recette
 * unique ne gagne tout ». Ici la recette est une strategie de confiance, et le monde est la
 * probabilite de rencontre repetee.
 */
describe("calibration : aucune strategie ne domine tous les mondes", () => {
  const winners = [0, 0.4, 0.9].map((repeatChance) =>
    tournament({ strategies: ["always-share", "always-steal", "reciprocator", "grudger"], rounds: 4000, repeatChance, seed: 21 }).ranking[0]!.strategy,
  );

  it("le gagnant change avec la structure des rencontres", () => {
    expect(new Set(winners).size).toBeGreaterThan(1);
  });

  it("sans rencontre repetee le voleur gagne ; avec repetition, une strategie CONDITIONNELLE gagne", () => {
    const mixed = tournament({ strategies: ["always-share", "always-steal", "reciprocator", "grudger"], rounds: 4000, repeatChance: 0, seed: 21 });
    expect(mixed.ranking[0]!.strategy).toBe("always-steal");

    // Laquelle des deux conditionnelles gagne depend de details (pardon, ordre des rencontres),
    // et c'est le fait a retenir : la simulation publique dit « ni la plus gentille, ni la plus
    // mechante », pas « la reciprocite exactement ». Fixer « reciprocator » serait une croyance,
    // pas un resultat : ici c'est le rancunier qui passe devant.
    const repeated = tournament({ strategies: ["always-share", "always-steal", "reciprocator", "grudger"], rounds: 4000, repeatChance: 0.9, seed: 21 });
    expect(["reciprocator", "grudger"]).toContain(repeated.ranking[0]!.strategy);
    expect(["always-share", "always-steal"]).not.toContain(repeated.ranking[0]!.strategy);
  });
});
