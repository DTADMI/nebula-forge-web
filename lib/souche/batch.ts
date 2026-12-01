import { PAIR_BUDGET } from "@/lib/souche/budget";

/**
 * Decoupage d'une avancee de plusieurs generations, pour ne pas figer la page.
 *
 * Le probleme mesure : au pire cas autorise par le formulaire (12 x 600), un pas
 * coute 14,59 ms. Avancer de dix generations dans une seule tache, c'est donc
 * environ 145 ms sans peinture ni reponse aux evenements : un gel, pas une
 * avancee rapide.
 *
 * La reponse n'est pas de supprimer le bouton (ce serait refuser l'exploration),
 * mais de decouper : chaque tache vise une demi-image, et entre deux taches la page
 * peint, repond et peut annuler.
 *
 * Le plancher est nomme : au pire cas, une seule generation coute deja 14,45 ms,
 * donc un morceau ne peut pas descendre sous ce temps. C'est exactement la raison
 * pour laquelle le budget de paires existe et pour laquelle la cadence ralentit
 * au-dela : le decoupage ne cree pas de temps, il rend la page vivante pendant le
 * travail.
 */
/** Budget d'une tache, en millisecondes : la moitie d'une image a 60 Hz. */
export const TASK_BUDGET_MS = 8;

/**
 * Cout estime d'un pas, en millisecondes, pour un nombre de paires donne.
 *
 * Modele lineaire calibre sur les mesures du 2026-11-30 et 2026-12-01 :
 * 0,65 ms a 300 paires, 14,59 ms a 7 200 paires. Il ne sert qu'a decouper, jamais
 * a decider d'un resultat : une erreur du modele ne change pas la simulation, elle
 * change seulement la taille des morceaux.
 */
export function estimateStepMs(pairs: number): number {
  return 0.002 * Math.max(0, pairs) + 0.05;
}

export interface BatchPlan {
  /** Generations par tache. */
  chunk: number;
  /** Nombre de taches prevues. */
  tasks: number;
  /** Cout estime d'un pas, dans l'unite qui a servi au calcul. */
  estimatedStepMs: number;
}

export function planBatch(count: number, pairs: number): BatchPlan {
  const generations = Math.max(1, Math.round(count));
  const estimatedStepMs = estimateStepMs(pairs);
  const perTask = Math.max(1, Math.floor(TASK_BUDGET_MS / estimatedStepMs));
  const chunk = Math.min(generations, perTask);
  return { chunk, tasks: Math.ceil(generations / chunk), estimatedStepMs };
}

/** Vrai quand une avancee merite d'etre decoupee : en dessous, une seule tache suffit. */
export function needsSlicing(count: number, pairs: number): boolean {
  return planBatch(count, pairs).tasks > 1;
}
