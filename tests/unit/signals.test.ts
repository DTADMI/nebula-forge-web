import { describe, expect, it } from "vitest";
import { deceptionPays, emitSignal, receiveSignal } from "../../lib/souche/lab/signals";

describe("signal avec cout", () => {
  it("un signal honnete coute plus cher qu'un mensonge : sinon personne ne mentirait", () => {
    const honest = emitSignal({ id: 1, emitter: 1, kind: "food-here", honest: true, kcal: 100, day: 0 });
    const lie = emitSignal({ id: 2, emitter: 1, kind: "food-here", honest: false, kcal: 100, day: 0 });
    expect(honest.kcal).toBe(92);
    expect(lie.kcal).toBe(97);
  });

  it("sans energie, on n'emet rien : on ne peut pas non plus mentir", () => {
    const broke = emitSignal({ id: 3, emitter: 1, kind: "threat", honest: false, kcal: 2, day: 0 });
    expect(broke.signal).toBeNull();
    expect(broke.reason).toMatch(/insuffisante/);
  });

  it("un mensonge demasque coute plus que la verite, un mensonge non demasque coute moins", () => {
    const signal = emitSignal({ id: 4, emitter: 1, kind: "help-wanted", honest: false, kcal: 100, day: 0 }).signal!;
    const caught = receiveSignal({ signal, verified: true, rng: () => 0 });
    const missed = receiveSignal({ signal, verified: true, rng: () => 0.99 });
    expect(caught.caught).toBe(true);
    expect(caught.penalty).toBeGreaterThan(0);
    expect(missed.caught).toBe(false);
    expect(missed.follows).toBe(true);
  });

  it("un signal honnete n'est jamais demasque", () => {
    const signal = emitSignal({ id: 5, emitter: 2, kind: "food-here", honest: true, kcal: 100, day: 0 }).signal!;
    const result = receiveSignal({ signal, verified: true, rng: () => 0 });
    expect(result.caught).toBe(false);
    expect(result.follows).toBe(true);
  });

  it("le seuil de detection est calcule, pas choisi", () => {
    const balance = deceptionPays({ gainOfDeception: 20, deceptiveCost: 3, caughtPenalty: 25, detectionChance: 0.4 });
    // (cout honnete - cout mensonger) / penalite : il ne depend ni du gain ni de la chance
    expect(balance.thresholdDetection).toBeCloseTo((8 - 3) / 25);
    expect(balance.thresholdDetection).toBeLessThan(1);
    // a detection faible, le mensonge paie ; a detection forte, la verite paie
    expect(deceptionPays({ gainOfDeception: 20, caughtPenalty: 25, detectionChance: 0.1 }).verdict).toBe("deceptive");
    expect(deceptionPays({ gainOfDeception: 20, caughtPenalty: 25, detectionChance: 0.9 }).verdict).toBe("honest");
  });
});
