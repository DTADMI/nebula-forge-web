/**
 * Budget energetique : la brique qui rend les comportements SELECTIONNABLES.
 *
 * Une punition gratuite est une regle divine ; une recompense gratuite est un avantage sans
 * prix, donc exploite jusqu'a disparaitre. Ici, chaque action coute, et un individu qui n'a
 * plus d'energie ne peut plus agir. C'est ce qui transforme « il pourrait punir » en « il
 * peut payer pour punir, donc la punition sera selectionnee seulement si elle rapporte ».
 */
export type EnergyAction = "move" | "attack" | "help" | "punish" | "reward" | "reproduce";

/** Couts en kilocalories. Declares, donc discutables, donc corrigeables. */
export const ENERGY_COST: Record<EnergyAction, number> = {
  move: 1,
  attack: 25,
  help: 20,
  punish: 30,
  reward: 15,
  reproduce: 120,
};

export interface EnergyState {
  kcal: number;
  alive: boolean;
}

export function canSpend(state: EnergyState, action: EnergyAction): boolean {
  return state.alive && state.kcal >= ENERGY_COST[action];
}

export function spend(state: EnergyState, action: EnergyAction): EnergyState {
  if (!canSpend(state, action)) return { kcal: state.kcal, alive: state.kcal > 0 };
  const kcal = state.kcal - ENERGY_COST[action];
  return { kcal, alive: kcal > 0 };
}

/** Metabolisme : consommation continue, plancher a zero, et la mort quand il n'y a plus rien. */
export function metabolize(state: EnergyState, kcalPerDay: number, days: number): EnergyState {
  const kcal = Math.max(0, state.kcal - kcalPerDay * Math.max(0, days));
  return { kcal, alive: kcal > 0 };
}

/** Energie recuperable d'un cadavre : proportionnelle a la masse, et perissable. */
export function carcassEnergy(massKcal: number, daysSinceDeath: number, halfLifeDays = 4): number {
  if (massKcal <= 0 || daysSinceDeath < 0) return 0;
  return massKcal * Math.pow(0.5, daysSinceDeath / Math.max(0.1, halfLifeDays));
}
