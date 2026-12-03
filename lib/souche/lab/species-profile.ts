/**
 * Profil d'espece simulable : les six axes de `docs/creative/46-methode-especes.md`
 * traduits en parametres, et les consequences demographiques verifiables.
 *
 * POURQUOI CE MODULE
 * Nos especes de fiction mentent presque toujours au meme endroit : la demographie. Une
 * espece qui vit 900 ans avec 1,2 enfant par femelle est stable seulement si la mortalite
 * annuelle est tres basse ; si elle ne l'est pas, l'espece s'eteint et le recit repose sur
 * un fait faux. Ce module ne raconte pas d'histoire : il calcule `R0` et dit si la
 * combinaison tient.
 *
 * CONVENTION, ECRITE PARCE QU'ELLE CHANGE TOUT
 * - `fecundity` compte les ENFANTS par femelle, pas les filles. `R0` compte les FILLES,
 *   donc `fecundity / 2` avant survie. Un document qui ecrit « R0 = 1,2 » avec 1,2 enfant
 *   par femelle emploie une autre convention : ce n'est pas une erreur de calcul, c'est un
 *   oubli de definition, et c'est ce genre d'oubli qu'un module rend visible.
 * - la survie est `(1 - annualMortality) ^ ageAtFirstBirth` : un individu doit survivre
 *   jusqu'a son premier enfant, pas jusqu'a la fin de sa vie.
 */
export type ReproductionMode = "sexuee" | "clonale" | "parasitaire" | "renaissance";
export type DietKind = "carnivore" | "herbivore" | "omnivore" | "detritivore" | "mineral";

export interface SpeciesProfile {
  name: string;
  /** Duree de vie typique, en annees. */
  longevityYears: number;
  /** Age au premier enfant, en annees : c'est lui qui decide le taux de croissance. */
  ageAtFirstBirthYears: number;
  /** Enfants par femelle sur toute sa vie (1,2 pour les Longs, 2,1 pour un humain). */
  fecundity: number;
  /** Mortalite annuelle, en part (0,0005 = 0,05 %). */
  annualMortality: number;
  reproduction: {
    mode: ReproductionMode;
    /** Duree de gestation ou d'incubation, en mois. */
    gestationMonths: number;
    /** Nombre d'adultes necessaires pour elever un jeune viable. */
    rearingAdults: number;
    /** Taille d'une portee, pour les modes a pontes. */
    clutchSize: number;
  };
  diet: {
    kind: DietKind;
    /** Energie par jour, en kilocalories. */
    kcalPerDay: number;
    /** Tolekrance aux aliments pauvres (0 a 1). */
    poorFoodTolerance: number;
  };
  carcass: {
    /** Un cadavre reste-t-il ? Et combien de jours ? */
    persists: boolean;
    daysToDecompose: number;
    /** Energie rendue par un cadavre, en kilocalories. */
    energyKcal: number;
  };
}

/** Filles attendues par femelle, compte tenu de la survie jusqu'au premier enfant. */
export function r0(profile: SpeciesProfile): number {
  const daughters = profile.reproduction.mode === "clonale" ? profile.fecundity : profile.fecundity / 2;
  const survival = Math.pow(1 - clamp01(profile.annualMortality), Math.max(0, profile.ageAtFirstBirthYears));
  return daughters * survival;
}

export interface DemographicVerdict {
  r0: number;
  verdict: "declin" | "stable" | "croissance";
  /** Mortalite annuelle qui rendrait la population stable, toutes choses egales. */
  toleratedMortality: number;
  /** Un evenement qui tue 90 % de la population : duree de retablissement, en annees. */
  recoveryYearsAfterCatastrophe: number;
  problems: string[];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/**
 * Verdict demographique, et les problemes de coherence qui rendent une espece impossible.
 *
 * Les problemes sont ecrits en clair parce qu'ils servent au conteur, pas seulement au
 * calcul : « 900 ans de vie avec 1,2 enfant et 1 % de mortalite » ne doit pas etre un
 * detail a corriger plus tard, c'est une espece eteinte depuis longtemps.
 */
export function verdict(profile: SpeciesProfile): DemographicVerdict {
  const value = r0(profile);
  const problems: string[] = [];

  if (value < 0.95) problems.push(`R0 = ${value.toFixed(2)} : la population decline, une fille pour deux femelles ne suffit pas`);
  else if (value > 1.2) problems.push(`R0 = ${value.toFixed(2)} : croissance forte, la population double sans frein`);

  // Duree de vie tres superieure a la generation : la population ne peut pas encaisser de
  // catastrophe, ce qui est une consequence ARITHMETIQUE, pas un trait de caractere.
  const generationYears = profile.ageAtFirstBirthYears;
  if (profile.longevityYears > 6 * Math.max(1, generationYears)) {
    problems.push(`longevite ${profile.longevityYears} ans pour une generation de ${generationYears} ans : une catastrophe fait perdre plusieurs generations d'un coup`);
  }

  if (profile.reproduction.rearingAdults > 2 && profile.reproduction.mode === "sexuee") {
    problems.push(`${profile.reproduction.rearingAdults} adultes necessaires pour elever un jeune : il faut une institution (triade, creche, contrat), pas un couple`);
  }

  if (profile.diet.kcalPerDay < 800 && profile.reproduction.rearingAdults > 1) {
    problems.push("metabolisme tres bas et elevage coopératif : il faut expliquer d'ou vient l'energie du groupe");
  }

  if (profile.diet.kind === "carnivore" && !profile.carcass.persists) {
    problems.push("carnivore sans cadavre : la chaine alimentaire n'a pas d'objet");
  }

  // Retablissement : une population stable a R0 = 1 ne rattrape jamais une perte ; seule
  // une fecondite excedentaire le permet, et le calcul le dit en annees.
  const growth = Math.max(value - 1, 0);
  const recoveryYears = growth === 0 ? Number.POSITIVE_INFINITY : Math.log(0.1) / Math.log(1 + growth / Math.max(1, generationYears));

  const toleratedMortality = 1 - Math.pow(1 / Math.max(2 / profile.fecundity, 1e-9), 1 / Math.max(1, profile.ageAtFirstBirthYears));

  return {
    r0: value,
    verdict: value < 0.95 ? "declin" : value > 1.2 ? "croissance" : "stable",
    toleratedMortality: clamp01(toleratedMortality),
    recoveryYearsAfterCatastrophe: Number.isFinite(recoveryYears) ? Math.max(0, recoveryYears) : Number.POSITIVE_INFINITY,
    problems,
  };
}
