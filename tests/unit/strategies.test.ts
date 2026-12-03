import { describe, expect, it } from "vitest";
import { STRATEGIES, canEmerge, emergentLandscape, type Brick } from "../../lib/souche/lab/strategies";

const strategy = (id: string) => STRATEGIES.find((entry) => entry.id === id)!;

describe("strategies emergentes et briques", () => {
  it("chaque strategie declare une signature observable", () => {
    for (const entry of STRATEGIES) {
      expect(entry.signature.length, entry.id).toBeGreaterThan(20);
      expect(entry.requires.length, entry.id).toBeGreaterThan(0);
    }
  });

  it("sans memoire d'interaction, ni punition ni recompense ni reciprocite", () => {
    const bricks: Brick[] = ["identity", "energy", "food-items", "attack", "space", "kinship"];
    for (const id of ["punishment", "reward", "reciprocity", "cooperation"]) {
      const verdict = canEmerge(strategy(id), bricks);
      expect(verdict.possible, id).toBe(false);
      expect(verdict.missing, id).toContain("interaction-memory");
    }
  });

  it("la punition exige de pouvoir infliger un cout, pas seulement se souvenir", () => {
    const withoutAttack: Brick[] = ["identity", "energy", "space", "interaction-memory"];
    expect(canEmerge(strategy("punishment"), withoutAttack).missing).toContain("attack");
  });

  it("l'eusocialite n'est possible qu'avec nid, philopatrie, chevauchement et division du travail", () => {
    const almost: Brick[] = ["identity", "energy", "kinship", "nest", "philopatry", "generation-overlap"];
    const verdict = canEmerge(strategy("eusociality"), almost);
    expect(verdict.possible).toBe(false);
    expect(verdict.missing).toEqual(["division-of-labour"]);
    expect(canEmerge(strategy("eusociality"), [...almost, "division-of-labour"]).possible).toBe(true);
  });

  it("le cannibalisme exige un cadavre : sans lui, il est indefini et non rare", () => {
    const noCarcass: Brick[] = ["identity", "energy", "kinship", "attack", "space"];
    expect(canEmerge(strategy("cannibalism"), noCarcass).missing).toEqual(["carcass"]);
  });

  it("avec les briques d'aujourd'hui, ce qui est possible et ce qui ne l'est pas est nomme", () => {
    const today: Brick[] = ["identity", "energy", "space", "attack", "escape", "food-items"];
    const landscape = emergentLandscape(today);
    expect(landscape.possible.map((entry) => entry.id)).toContain("predation");
    expect(landscape.possible.map((entry) => entry.id)).toContain("predator-avoidance");
    expect(landscape.possible.map((entry) => entry.id)).not.toContain("punishment");
    expect(landscape.blocked.every((entry) => entry.missing.length > 0)).toBe(true);
  });
});
