/**
 * Rencontre entre deux individus : ce que les briques permettent, et rien de plus.
 *
 * POURQUOI CE MODULE EXISTE
 * Les briques (memoire, energie, cadavre) sont inertes tant que personne ne les fait se
 * rencontrer. Ce module est la REGLE DE RENCONTRE : deux individus proches, un budget
 * energetique, une attitude memorisee, et un resultat. Il ne decide pas d'une Strategie :
 * il applique ce que l'individu peut payer et ce qu'il se souvient.
 *
 * L'ordre des verifications est delibere, et il est la lecon du projet :
 * 1. peuvent-ils agir ? (energie) : un affame n'agit pas, donc il ne punit pas ;
 * 2. que se rappellent-ils ? (memoire) : sans souvenir, pas de reciprocite ;
 * 3. que font-ils ? (attaque, aide, partage) et a quel cout.
 *
 * Un individu qui n'a pas les moyens d'un geste ne le fait pas : c'est ce qui fait emerger
 * la difference entre « pourrait » et « fait », et c'est la seule facon d'obtenir une
 * strategie qui puisse etre perdue par selection.
 */
import { canSpend, ENERGY_COST, spend, type EnergyAction, type EnergyState } from "./energy";
import { attitude, remember, type Memory } from "./interaction-memory";

export interface Individual {
  id: number;
  energy: EnergyState;
  /** Traits phenotypiques nommes : c'est sur eux que la selection agit. */
  traits: Record<string, number>;
  /** Energie apportee par une proie si elle est tuee, en kcal. */
  bodyKcal: number;
}

export type InteractionKind = "none" | "attack" | "help" | "share" | "ignore";

export interface InteractionResult {
  kind: InteractionKind;
  /** Cout paye par l'acteur, en kcal. */
  cost: number;
  /** Energie gagnee par l'acteur (proie) ou par le receveur (aide, partage). */
  gainActor: number;
  gainTarget: number;
  targetKilled: boolean;
  reason: string;
}

const NOTHING: InteractionResult = { kind: "none", cost: 0, gainActor: 0, gainTarget: 0, targetKilled: false, reason: "" };

/**
 * Applique une rencontre. `aggression` et `altruism` sont des traits de l'acteur (0 a 1) :
 * ce sont des PRE-DISPOSITIONS, pas des comportements, et elles doivent pouvoir s'eteindre.
 */
export function encounter(input: {
  actor: Individual;
  target: Individual;
  memory: Memory;
  step: number;
  /** Energie disponible dans l'environnement au point de rencontre (nourriture). */
  foodKcal: number;
  kin?: number;
}): { result: InteractionResult; actor: Individual; target: Individual; memory: Memory } {
  let { actor } = input;
  const { target, memory, step } = input;
  const aggression = actor.traits.aggression ?? 0;
  const altruism = actor.traits.altruism ?? 0;
  const remembered = attitude(memory, actor.id, target.id, step);

  const applyCost = (action: EnergyAction): number => {
    const before = actor.energy.kcal;
    actor = { ...actor, energy: spend(actor.energy, action) };
    return before - actor.energy.kcal;
  };

  // 1. Privation : l'acteur affame cherche la nourriture avant tout, et ne peut pas attaquer
  //    s'il ne peut pas payer l'attaque.
  if (input.foodKcal > 0) {
    const eaten = Math.min(input.foodKcal, 200);
    return {
      result: { kind: "share", cost: 0, gainActor: eaten, gainTarget: 0, targetKilled: false, reason: "nourriture disponible : pas de conflit necessaire" },
      actor: { ...actor, energy: { kcal: actor.energy.kcal + eaten, alive: true } },
      target,
      memory,
    };
  }

  // 2. Attaque : elle exige de payer, et elle est plus probable contre un non-parent.
  const kinBonus = input.kin !== undefined ? (1 - input.kin) : 1;
  if (aggression > 0.5 && canSpend(actor.energy, "attack") && remembered <= 0 && kinBonus > 0.5) {
    const cost = applyCost("attack");
    const killed = actor.traits.strength >= target.traits.strength + (1 - kinBonus) * 0.2;
    remember(memory, target.id, actor.id, step, killed ? "bad" : "bad");
    return {
      result: { kind: "attack", cost, gainActor: killed ? target.bodyKcal : 0, gainTarget: 0, targetKilled: killed, reason: killed ? "proie tuee et consommee" : "attaque non fatale" },
      actor: { ...actor, energy: { kcal: actor.energy.kcal + (killed ? target.bodyKcal : 0), alive: actor.energy.kcal + (killed ? target.bodyKcal : 0) > 0 } },
      target: killed ? { ...target, energy: { kcal: 0, alive: false } } : target,
      memory,
    };
  }

  // 3. Aide : elle exige de payer aussi, et elle suit le souvenir (reciprocite) avant la
  //    disposition genetique. Sans memoire, seule la predisposition agit.
  const reciprocity = remembered > 0.2;
  if (canSpend(actor.energy, "help") && (reciprocity || altruism > 0.6) && (input.kin ?? 0) > 0.125) {
    const cost = applyCost("help");
    remember(memory, actor.id, target.id, step, "good");
    return {
      result: { kind: "help", cost, gainActor: 0, gainTarget: 40, targetKilled: false, reason: reciprocity ? "aide par reciprocite memorisee" : "aide par predisposition, entre proches" },
      actor,
      target: { ...target, energy: { kcal: target.energy.kcal + 40, alive: true } },
      memory,
    };
  }

  // Le refus NOMME ce qui manque : des moyens, ou une raison d'agir. Un « rien ne se passe »
  // muet empeche de distinguer un agent econome d'un agent sans pouvoir.
  const wantedAttack = aggression > 0.5 && remembered <= 0;
  const wantedHelp = reciprocity || altruism > 0.6;
  const reason = wantedAttack && !canSpend(actor.energy, "attack")
    ? "moyens insuffisants pour attaquer"
    : wantedHelp && !canSpend(actor.energy, "help")
      ? "moyens insuffisants pour aider"
      : "ni attaque possible, ni aide justifiee";

  return {
    result: { ...NOTHING, kind: "ignore", reason },
    actor,
    target,
    memory,
  };
}

export { ENERGY_COST };
