/**
 * Signal : coordination entre individus, avec un cout.
 *
 * POURQUOI LE COUT EST LA CONDITION, PAS UN DETAIL
 * Un signal gratuit se ment sans conséquence : il suffit d'annoncer « nourriture ici » pour
 * attirer les autres et prendre la ressource. Un signal couteux, lui, ne se ment pas
 * impunement : c'est la logique du handicap (Zahavi) et le principe de la publicite couteuse
 * en biologie du signal. Sans cout, on ne simule pas de la communication, on simule du bruit.
 *
 * ET LE MENTEUR DOIT POUVOIR ETRE DEMASQUE
 * Un signal couteux mais invérifiable ne stabilise rien : il faut une chance de detection,
 * et un cout pour le menteur pris. C'est ce qui distingue une communication stable d'une
 * duperie qui s'effondre a la premiere verification.
 */
export type SignalKind = "food-here" | "threat" | "help-wanted";

export interface Signal {
  id: number;
  emitter: number;
  kind: SignalKind;
  /** Vrai si le signal est conforme a l'etat reel. */
  honest: boolean;
  /** Cout paye par l'emetteur, en kcal. */
  cost: number;
  /** Generation du signal : sert a l'ignorer s'il est perime. */
  day: number;
}

export interface SignalConfig {
  /** Cout d'un signal honnete : c'est ce qui le rend credible. */
  honestCost: number;
  /** Cout d'un signal mensonger : moins cher, sinon personne ne mentirait. */
  deceptiveCost: number;
  /** Probabilite qu'un mensonge soit demasque par un receveur attentif. */
  detectionChance: number;
  /** Cout pour l'emetteur demasque : perte de credibilite chiffree. */
  caughtPenalty: number;
}

export const DEFAULT_SIGNAL_CONFIG: SignalConfig = {
  honestCost: 8,
  deceptiveCost: 3,
  detectionChance: 0.4,
  caughtPenalty: 25,
};

export interface EmissionResult {
  signal: Signal | null;
  /** Energie restante de l'emetteur. */
  kcal: number;
  reason: string;
}

/**
 * Emet un signal si l'emetteur peut payer. Un individu sans energie n'emet rien : il ne peut
 * pas non plus mentir, ce qui est une consequence du budget et non une regle morale.
 */
export function emitSignal(input: {
  id: number;
  emitter: number;
  kind: SignalKind;
  honest: boolean;
  kcal: number;
  day: number;
  config?: Partial<SignalConfig>;
}): EmissionResult {
  const config = { ...DEFAULT_SIGNAL_CONFIG, ...(input.config ?? {}) };
  const cost = input.honest ? config.honestCost : config.deceptiveCost;
  if (input.kcal < cost) {
    return { signal: null, kcal: input.kcal, reason: `energie insuffisante : ${input.kcal} kcal pour un cout de ${cost}` };
  }
  return {
    signal: { id: input.id, emitter: input.emitter, kind: input.kind, honest: input.honest, cost, day: input.day },
    kcal: input.kcal - cost,
    reason: input.honest ? "signal honnete, cout paye" : "signal mensonger, cout reduit",
  };
}

export interface ReceptionResult {
  /** Le receveur suit-il le signal ? */
  follows: boolean;
  /** L'emetteur a-t-il ete demasque ? */
  caught: boolean;
  /** Cout pour l'emetteur demasque. */
  penalty: number;
  reason: string;
}

/**
 * Reception : un receveur attentif demasque un mensonge avec `detectionChance`, mais il ne peut
 * pas demasquer un signal honnete. C'est ce qui rend la credibilite gagnable ET perdable.
 */
export function receiveSignal(input: {
  signal: Signal;
  verified: boolean;
  rng: () => number;
  config?: Partial<SignalConfig>;
}): ReceptionResult {
  const config = { ...DEFAULT_SIGNAL_CONFIG, ...(input.config ?? {}) };
  const { signal } = input;
  if (signal.honest) {
    return { follows: true, caught: false, penalty: 0, reason: "signal honnete : on suit" };
  }
  const caught = input.verified && input.rng() < config.detectionChance;
  if (caught) {
    return { follows: false, caught: true, penalty: config.caughtPenalty, reason: "mensonge demasque : le receveur ne suit pas, l'emetteur paie" };
  }
  return { follows: true, caught: false, penalty: 0, reason: "mensonge non demasque : il paie moins cher que la verite" };
}

/**
 * Equilibre : le mensonge paie-t-il ? Comparaison explicite des deux esperances, pour que le
 * seuil de detection ne soit pas un gout mais un calcul.
 */
export function deceptionPays(input?: Partial<SignalConfig> & { gainOfDeception?: number }): {
  honestNet: number;
  deceptiveNet: number;
  verdict: "honest" | "deceptive" | "tie";
  thresholdDetection: number;
} {
  const config = { ...DEFAULT_SIGNAL_CONFIG, ...(input ?? {}) };
  const gain = input?.gainOfDeception ?? 10;
  // L'emetteur honnete touche AUSSI le benefice du signal (on le suit), il paie simplement plus
  // cher pour le rendre credible. Comparer a `-honestCost` seul revenait a supposer qu'il
  // n'en tirait rien, ce qui rendait le mensonge TOUJOURS gagnant : un modele qui ne peut pas
  // produire d'honnetete n'a pas besoin d'etre simule, il est ecrit d'avance.
  const honestNet = gain - config.honestCost;
  const deceptiveNet = gain - config.deceptiveCost - config.detectionChance * config.caughtPenalty;
  // Seuil : la detection a partir de laquelle le mensonge cesse de payer, soit
  // (cout honnete - cout mensonger) / penalite. Il ne depend ni du gain ni de la chance.
  const thresholdDetection = (config.honestCost - config.deceptiveCost) / config.caughtPenalty;
  return {
    honestNet,
    deceptiveNet,
    verdict: Math.abs(deceptiveNet - honestNet) < 1e-9 ? "tie" : deceptiveNet > honestNet ? "deceptive" : "honest",
    thresholdDetection,
  };
}
