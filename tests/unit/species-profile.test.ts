import { describe, expect, it } from "vitest";
import { r0, verdict, type SpeciesProfile } from "../../lib/souche/lab/species-profile";

function longs(): SpeciesProfile {
  return {
    name: "Les Longs",
    longevityYears: 900,
    ageAtFirstBirthYears: 120,
    fecundity: 1.2,
    annualMortality: 0.0005,
    reproduction: { mode: "sexuee", gestationMonths: 14, rearingAdults: 3, clutchSize: 1 },
    diet: { kind: "omnivore", kcalPerDay: 1200, poorFoodTolerance: 0.9 },
    carcass: { persists: true, daysToDecompose: 20, energyKcal: 40000 },
  };
}

describe("profil d'espece simulable", () => {
  it("R0 compte les FILLES, donc la fecondite divisee par deux", () => {
    const human = { ...longs(), ageAtFirstBirthYears: 25, fecundity: 2.1, annualMortality: 0 };
    expect(r0(human)).toBeCloseTo(1.05);
  });

  it("la survie compte jusqu'au premier enfant, pas jusqu'a la fin de vie", () => {
    const fragile = { ...longs(), annualMortality: 0.01 };
    const robust = { ...longs(), annualMortality: 0.0005 };
    expect(r0(fragile)).toBeLessThan(r0(robust));
  });

  it("Les Longs, tels qu'ecrits, sont en DECLIN : le module le dit au lieu de le cacher", () => {
    // 1,2 enfant par femelle = 0,6 fille, et la survie jusqu'a 120 ans donne 0,94 :
    // R0 = 0,57. La fiche annonce « R0 = 1,2 », ce qui n'est vrai que si la fecondite
    // compte des FILLES, ou si la mortalite est nulle. L'ecart n'est pas un bug du module :
    // c'est une convention non ecrite dans la fiche d'espece, et c'est ce que ce test fixe.
    const asWritten = verdict(longs());
    expect(asWritten.verdict).toBe("declin");
    expect(asWritten.r0).toBeLessThan(0.6);

    // Lecture « filles par femelle » : la meme espece devient stable.
    const countingDaughters = verdict({ ...longs(), fecundity: 2.4 });
    expect(countingDaughters.verdict).toBe("stable");
  });

  it("une espece stable ne se retablit pas d'une catastrophe qui tue 90 %", () => {
    expect(verdict(longs()).recoveryYearsAfterCatastrophe).toBe(Number.POSITIVE_INFINITY);
  });

  it("trois adultes pour elever un jeune exige une institution, et le dit", () => {
    const problems = verdict(longs()).problems.join(" ");
    expect(problems).toMatch(/institution/);
  });

  it("une longevite tres superieure a la generation est signalee comme fragilite arithmetique", () => {
    const problems = verdict(longs()).problems.join(" ");
    expect(problems).toMatch(/catastrophe/);
  });

  it("un carnivore sans cadavre est incoherent", () => {
    const broken: SpeciesProfile = { ...longs(), diet: { kind: "carnivore", kcalPerDay: 2000, poorFoodTolerance: 0.1 }, carcass: { persists: false, daysToDecompose: 0, energyKcal: 0 } };
    expect(verdict(broken).problems.join(" ")).toMatch(/cadavre/);
  });
});
