/**
 * Calibration des couts energetiques : le critere de la simulation publique des prix.
 *
 * « Au moins une recette unique ne doit pas tout gagner. » Ici, les recettes sont des strategies
 * (partager, voler, punir, aider) et les couts sont ceux de `energy.ts`. Un cout declare est un
 * point de depart discutable ; un cout calibre est un resultat.
 *
 * La methode est volontairement simple et verifiable : on evalue chaque strategie dans une
 * population melangee et dans un face-a-face repete, et on cherche s'il existe une strategie qui
 * gagne DANS LES DEUX. Si oui, le jeu de couts est domine et doit etre revu.
 */
import { ENERGY_COST, type EnergyAction } from "./energy";
import { roundRobin, tournament, type StrategyKind } from "./trust";

export interface CostVerdict {
  /** Gagnant en population melangee (sans rencontre repetee). */
  mixedWinner: StrategyKind;
  /** Gagnant en face-a-face repete. */
  pairedWinner: StrategyKind;
  /** Vrai si une meme strategie gagne dans les deux structures : le jeu de couts est domine. */
  dominated: boolean;
  /** Cout total des actions de cooperation et de sanction, pour comparer deux jeux. */
  socialCost: number;
  /**
   * Les couts DECIDENT-ils quelque chose ? Si le gagnant ne change jamais quand on multiplie le
   * cout de l'aide et de la sanction, les couts sont decoratifs : ils n'entrent dans aucune
   * decision, et un modele ou punir coute 30 ou 3 produit la meme histoire.
   */
  costsDecide: boolean;
  /** Gagnants observes pour differentes valeurs de cout, pour montrer la sensibilite. */
  winners: StrategyKind[];
}

export function evaluateCosts(costs: Record<EnergyAction, number>): CostVerdict {
  const strategies: StrategyKind[] = ["always-share", "always-steal", "reciprocator", "grudger"];
  const mixed = tournament({ strategies, rounds: 3000, repeatChance: 0, seed: 17 }).ranking[0]!;
  const paired = roundRobin({ strategies, rounds: 120 }).ranking[0]!;

  // Sensibilite : on fait varier le cout social et on regarde si le gagnant bouge. Un cout que
  // rien ne lit n'est pas un cout, c'est une case dans un fichier.
  const winners = [0.5, 1, 2, 4].map((factor) => {
    const scaled = { ...costs, help: Math.round(costs.help * factor), punish: Math.round(costs.punish * factor) };
    return roundRobin({ strategies, rounds: 120, generosity: Math.min(0.9, scaled.help / Math.max(1, scaled.punish)) }).ranking[0]!.strategy;
  });

  return {
    mixedWinner: mixed.strategy,
    pairedWinner: paired.strategy,
    dominated: mixed.strategy === paired.strategy,
    socialCost: costs.help + costs.reward + costs.punish,
    costsDecide: new Set(winners).size > 1,
    winners,
  };
}

/**
 * Cherche un jeu de couts non domine autour d'un jeu de depart, en faisant varier le cout des
 * actions sociales. Rend le premier jeu trouve, ou null : un echec explicite vaut mieux qu'un
 * jeu « calibre » qui n'a jamais ete verifie.
 */
export function calibrateSocialCosts(input?: {
  base?: Record<EnergyAction, number>;
  multipliers?: number[];
}): { costs: Record<EnergyAction, number>; verdict: CostVerdict } | null {
  const base = input?.base ?? ENERGY_COST;
  const multipliers = input?.multipliers ?? [0.5, 1, 2, 4];
  for (const helpFactor of multipliers) {
    for (const punishFactor of multipliers) {
      const costs: Record<EnergyAction, number> = {
        ...base,
        help: Math.round(base.help * helpFactor),
        punish: Math.round(base.punish * punishFactor),
      };
      const verdict = evaluateCosts(costs);
      if (!verdict.dominated) return { costs, verdict };
    }
  }
  return null;
}
