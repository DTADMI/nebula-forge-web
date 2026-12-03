/**
 * Nid : la brique des soins parentaux, et le prealable de l'eusocialite.
 *
 * POURQUOI UN NID ET PAS UN TRAIT « SOIN »
 * Un soin parental n'existe pas sans trois choses : un LIEU qui porte les jeunes, une DUREE de
 * dependance, et une depense repetee. Un trait « soin » sans nid serait un comportement ecrit a
 * la main, et il ne pourrait pas etre perdu par selection.
 *
 * Ce module tient le nid : sa reserve, ses jeunes, leur age, et l'issue de chaque pas.
 */
export interface Young {
  id: number;
  bornStep: number;
  /** Energie accumulee par les soins recus. */
  kcal: number;
  alive: boolean;
}

export interface Nest {
  id: number;
  site: string;
  /** Reserve du nid, en kilocalories. */
  kcal: number;
  young: Young[];
  /** Nombre d'adultes presents : c'est ce qui permet la cooperation d'elevage. */
  adults: number;
}

export interface NestConfig {
  /** Duree de dependance, en pas. */
  dependencySteps: number;
  /** Energie requise pour qu'un jeune soit sevre. */
  weanKcal: number;
  /** Energie consommee par le nid a chaque pas (entretien). */
  upkeepPerStep: number;
  /** Energie maximale que le nid peut stocker : un nid n'est pas un grenier infini. */
  capacityKcal: number;
}

export function createNest(input: { id: number; site: string; kcal: number; adults: number }): Nest {
  return { id: input.id, site: input.site, kcal: Math.max(0, input.kcal), young: [], adults: Math.max(0, input.adults) };
}

export function addYoung(nest: Nest, id: number, step: number): Nest {
  nest.young.push({ id, bornStep: step, kcal: 0, alive: true });
  return nest;
}

/** Les adultes apportent de l'energie ; le trop-plein est perdu, et c'est un cout reel. */
export function provision(nest: Nest, kcal: number, capacity: number): number {
  const before = nest.kcal;
  nest.kcal = Math.min(capacity, nest.kcal + Math.max(0, kcal));
  return nest.kcal - before;
}

export interface NestStep {
  nest: Nest;
  weaned: number[];
  starved: number[];
}

/**
 * Un pas de nid : entretien, distribution aux jeunes, sevrage, famine.
 *
 * L'ordre compte : on paie l'entretien AVANT de nourrir, sinon un nid trop plein de jeunes
 * paraitrait riche alors qu'il est en train de s'epuiser.
 */
export function stepNest(nest: Nest, step: number, config: NestConfig): NestStep {
  nest.kcal = Math.max(0, nest.kcal - config.upkeepPerStep);
  const weaned: number[] = [];
  const starved: number[] = [];
  const dependents = nest.young.filter((entry) => entry.alive);
  for (const entry of dependents) {
    const share = dependents.length === 0 ? 0 : Math.min(nest.kcal / dependents.length, config.weanKcal / Math.max(1, config.dependencySteps) * 1.2);
    nest.kcal = Math.max(0, nest.kcal - share);
    entry.kcal += share;
    const age = step - entry.bornStep;
    if (age >= config.dependencySteps && entry.kcal >= config.weanKcal) {
      weaned.push(entry.id);
      entry.alive = false;
      continue;
    }
    if (entry.kcal <= 0 && age > config.dependencySteps / 2) {
      starved.push(entry.id);
      entry.alive = false;
    }
  }
  nest.young = nest.young.filter((entry) => entry.alive);
  return { nest, weaned, starved };
}

/**
 * Philopatrie : la probabilite de rester pres du nid decroit avec la distance, et croit avec le
 * nombre d'adultes presents. C'est la brique qui rend une colonie pensable sans l'ecrire.
 */
export function philopatryProbability(distance: number, adults: number): number {
  const distanceFactor = Math.exp(-Math.max(0, distance) / 50);
  const socialFactor = Math.min(1, 0.3 + adults * 0.15);
  return Math.min(1, Math.max(0, distanceFactor * socialFactor));
}
