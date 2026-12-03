import { describe, expect, it } from "vitest";
import { PAYOFF, createAgent, playRound, roundRobin, tournament } from "../../lib/souche/lab/trust";

describe("confiance : partager ou voler", () => {
  it("la matrice de gains est celle de la simulation : partage mutuel 3/3, voler une dupe 5/0", () => {
    expect(PAYOFF.share.share).toEqual([3, 3]);
    expect(PAYOFF.steal.share).toEqual([5, 0]);
    expect(PAYOFF.steal.steal).toEqual([1, 1]);
  });

  it("deux voleurs s'appauvrissent : c'est pourquoi ils finissent par disparaitre", () => {
    const a = createAgent(1, "always-steal");
    const b = createAgent(2, "always-steal");
    playRound(a, b);
    expect(a.score).toBe(1);
    expect(b.score).toBe(1);
    const sharers = [createAgent(3, "always-share"), createAgent(4, "always-share")];
    playRound(sharers[0]!, sharers[1]!);
    expect(sharers[0]!.score).toBe(3);
  });

  it("sans rencontre repetee, la reciprocite ne paie pas : les voleurs gagnent", () => {
    const result = tournament({ strategies: ["always-share", "always-steal", "reciprocator"], rounds: 3000, repeatChance: 0, seed: 7 });
    expect(result.ranking[0]!.strategy).toBe("always-steal");
  });

  it("en face-a-face repete, la reciprocite passe devant les voleurs : la confiance tient", () => {
    const result = roundRobin({ strategies: ["always-share", "always-steal", "reciprocator"], rounds: 200 });
    expect(result.ranking[0]!.strategy).toBe("reciprocator");
    expect(result.totals.reciprocator).toBeGreaterThan(result.totals["always-steal"]);
  });

  it("les deux structures ne donnent pas le meme gagnant : melange et face-a-face sont deux experiences", () => {
    const mixed = tournament({ strategies: ["always-share", "always-steal", "reciprocator"], rounds: 3000, repeatChance: 0, seed: 7 });
    const paired = roundRobin({ strategies: ["always-share", "always-steal", "reciprocator"], rounds: 200 });
    expect(mixed.ranking[0]!.strategy).toBe("always-steal");
    expect(paired.ranking[0]!.strategy).toBe("reciprocator");
  });

  it("la strategie qui domine ne gagne pas tous les combats : elle perd contre un voleur", () => {
    const reciprocator = createAgent(1, "reciprocator");
    const thief = createAgent(2, "always-steal");
    thief.grudges.set(1, 0);
    playRound(reciprocator, thief);
    playRound(thief, reciprocator);
    expect(reciprocator.score).toBeLessThan(thief.score);
    // et pourtant elle gagne le tournoi : c'est le resultat contre-intuitif a retenir.
  });

  it("la rancune dure : un vol subi suffit a changer le coup suivant", () => {
    const grudger = createAgent(1, "grudger");
    expect(grudger.grudges.size).toBe(0);
    const thief = createAgent(2, "always-steal");
    playRound(thief, grudger);
    expect(grudger.grudges.get(2)).toBe(1);
  });
});
