import type { SoucheConfig } from "@/lib/souche/engine";

/**
 * Le budget de calcul du laboratoire, et le mode degrade qui le suit.
 *
 * Pourquoi un budget de paires et pas un plafond d'individus : le cout d'un pas
 * est en `individus x sous-populations` (chaque pas parcourt chaque individu de
 * chaque sous-population). Mesure du 2026-11-30 sur cette station : 0,65 ms a 300
 * individus, 14,23 ms a 12 x 600. Le budget est donc exprime dans l'unite qui
 * decide du temps, pas dans celle qui se voit.
 *
 * Et surtout : depasser le budget n'interdit rien. On continue de simuler, avec
 * un affichage agrege et une cadence plus lente, et la raison est ecrite a
 * l'ecran. Une limite qui refuse d'explorer n'est pas une limite, c'est un mur.
 */
export const PAIR_BUDGET = 4000;

export interface BudgetState {
  /** Individus x sous-populations, l'unite du cout. */
  pairs: number;
  overBudget: boolean;
  /** Cadence du mode degrade, en millisecondes par generation. */
  cadenceMs: number;
  /** Faut-il forcer l'affichage agrege, un blob par sous-population ? */
  forceAggregate: boolean;
}

export function budgetOf(config: Pick<SoucheConfig, "individualsPerDeme" | "demes">): BudgetState {
  const individuals = Math.max(0, Math.round(config.individualsPerDeme));
  const demes = Math.max(1, Math.round(config.demes));
  const pairs = individuals * demes;
  const overBudget = pairs > PAIR_BUDGET;
  return {
    pairs,
    overBudget,
    cadenceMs: overBudget ? 400 : 120,
    forceAggregate: overBudget && demes > 1,
  };
}
