/**
 * Biomes : trois axes de ressource, et des saisons.
 *
 * POURQUOI TROIS AXES ET PAS UN
 * Une simulation publique (40 especes de plantes issues d'un ancetre unique) tient parce que son
 * monde a de la LUMIERE, de l'EAU et des PENTES. Ces trois axes font que deux endroits differents
 * demandent deux morphologies differentes, donc que la specialisation paie, donc que plusieurs
 * especes coexistent. Avec un seul axe, une seule strategie gagne toujours : c'est un resultat
 * de modele pauvre, ce n'est pas une loi du vivant.
 *
 * LA SAISON EST LA VARIABLE QUI DECIDE ENTRE SPECIALISTE ET GENERALISTE
 * Un specialiste gagne sur son patch et perd ailleurs. Si le patch change souvent (saisons
 * rapides, forte variabilite), le specialiste perd a chaque changement et le generaliste, qui
 * n'excelle nulle part mais ne s'effondre jamais, prend l'avantage. C'est testable, et c'est
 * teste : le gagnant change avec la variabilite, donc il n'y a pas de « meilleure espece ».
 */
export type Axis = "light" | "water" | "slope";

export interface Patch {
  /** Ressources locales, de 0 a 1, par axe. */
  resources: Record<Axis, number>;
}

export interface Specialisation {
  /** Affinite de l'espece par axe, de 0 a 1. Un generaliste vaut 0,5 partout. */
  affinity: Record<Axis, number>;
}

export const AXES: Axis[] = ["light", "water", "slope"];

/**
 * Qualite d'un patch pour un phenotype : moyenne des accords entre affinite et ressource.
 * Un specialiste aligne sur son axe approche 1 ; un generaliste plafonne plus bas mais ne
 * s'effondre jamais.
 */
export function patchQuality(specialisation: Specialisation, patch: Patch): number {
  // Liebig, traduit en production : la qualite est le PRODUIT des adequations ponderees par la
  // ressource, pas leur moyenne. La difference n'est pas cosmetique : avec une moyenne, un
  // specialiste garde la moitie de son score sur un patch qui ne lui convient pas du tout, et il
  // gagne donc partout. Avec un produit, un axe ou il est mal adapte effondre le rendement, ce
  // qui est la raison meme pour laquelle un specialiste ne peut pas vivre ailleurs.
  let quality = 1;
  for (const axis of AXES) {
    const resource = Math.max(0.001, patch.resources[axis]);
    const affinity = Math.max(0.001, specialisation.affinity[axis]);
    quality *= Math.pow(affinity, resource);
  }
  return quality;
}

/**
 * Facteur saisonnier, de 0 a 1 : un cycle en cosinus, avec une amplitude declaree. Une saison
 * d'amplitude 0 est un monde stable ; une amplitude de 1 est un monde qui alterne le tout et le
 * rien, ce qui est invivable pour un specialiste.
 */
export function seasonFactor(day: number, seasonLengthDays: number, amplitude = 0.5): number {
  if (seasonLengthDays <= 0) return 1 - amplitude / 2;
  const phase = (2 * Math.PI * day) / seasonLengthDays;
  return Math.min(1, Math.max(0, 1 - amplitude / 2 + (amplitude / 2) * Math.cos(phase)));
}

/** Ressource disponible d'un patch un jour donne, apres saison. */
export function availableAt(specialisation: Specialisation, patch: Patch, day: number, seasonLengthDays: number, amplitude = 0.5): number {
  return patchQuality(specialisation, patch) * seasonFactor(day, seasonLengthDays, amplitude);
}

/**
 * Rendement moyen sur un ensemble de patches qui alternent : c'est ce qui tranche entre
 * specialiste et generaliste. `switchEveryDays` est la duree pendant laquelle un patch reste
 * le meme.
 */
export function averageYield(input: {
  specialisation: Specialisation;
  patches: Patch[];
  days: number;
  switchEveryDays: number;
  seasonLengthDays: number;
  amplitude?: number;
}): number {
  const { specialisation, patches, days, switchEveryDays, seasonLengthDays, amplitude = 0.5 } = input;
  if (patches.length === 0) return 0;
  let total = 0;
  for (let day = 0; day <= days; day += 1) {
    const patch = patches[Math.floor(day / Math.max(1, switchEveryDays)) % patches.length]!;
    total += availableAt(specialisation, patch, day, seasonLengthDays, amplitude);
  }
  return total / (days + 1);
}

export const GENERALIST: Specialisation = { affinity: { light: 0.5, water: 0.5, slope: 0.5 } };
export const LIGHT_SPECIALIST: Specialisation = { affinity: { light: 1, water: 0.1, slope: 0.1 } };
