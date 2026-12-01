import type { SoucheConfig } from "@/lib/souche/engine";

/**
 * Rendre une configuration TOUJOURS valide, en nommant chaque ajustement.
 *
 * Pourquoi : `createSimulation` **leve une exception** sur une configuration hors
 * bornes ("Configuration refusee : ..."). Dans un formulaire libre, cela veut dire
 * qu'une personne qui tape `9999` individus obtient un ecran casse, pas une
 * limite. Une limite doit changer de mode, pas casser la page.
 *
 * Chaque champ est ramene dans ses bornes, et l'ajustement est DECLARE : un
 * reglage corrige en silence serait aussi faux qu'un plantage, parce que la
 * personne croirait simuler ce qu'elle a tape.
 */
export interface AdjustableField {
  /** Cle i18n du libelle du champ. */
  key: string;
  min: number;
  max: number;
  integer?: boolean;
  fallback: number;
}

export const SANITIZE_FIELDS: Record<string, AdjustableField> = {
  individualsPerDeme: { key: "souche.lab.individuals", min: 20, max: 600, integer: true, fallback: 200 },
  demes: { key: "souche.lab.demes", min: 1, max: 12, integer: true, fallback: 1 },
  loci: { key: "souche.lab.loci", min: 1, max: 16, integer: true, fallback: 8 },
  generations: { key: "souche.lab.generations", min: 1, max: 2000, integer: true, fallback: 60 },
  mutationRate: { key: "souche.lab.mutation", min: 0, max: 0.1, fallback: 0.001 },
  effectSize: { key: "souche.lab.effect", min: 0, max: 1, fallback: 0.25 },
  selectionWidth: { key: "souche.lab.selection", min: 0, max: 5, fallback: 1.5 },
  migrationRate: { key: "souche.lab.migration", min: 0, max: 0.2, fallback: 0 },
  assortativeMating: { key: "souche.lab.assortative", min: 0, max: 5, fallback: 0 },
};

export interface Adjustment {
  key: string;
  from: number;
  to: number;
}

export interface SanitizeResult {
  config: SoucheConfig;
  adjustments: Adjustment[];
}

function clampNumber(raw: unknown, field: AdjustableField): number {
  const value = typeof raw === "number" && Number.isFinite(raw) ? raw : field.fallback;
  const rounded = field.integer ? Math.round(value) : value;
  return Math.min(field.max, Math.max(field.min, rounded));
}

/**
 * Ramene les champs bornes dans leurs bornes, et rend la liste des ajustements.
 * Les autres champs passent tels quels : la validation du moteur reste le juge
 * pour les champs qui n'ont pas de borne de formulaire.
 */
export function sanitizeConfig(input: SoucheConfig): SanitizeResult {
  const config: SoucheConfig = { ...input };
  const adjustments: Adjustment[] = [];

  for (const [field, bounds] of Object.entries(SANITIZE_FIELDS)) {
    const current = (config as unknown as Record<string, number>)[field];
    const next = clampNumber(current, bounds);
    if (next !== current) {
      adjustments.push({ key: bounds.key, from: Number.isFinite(current) ? current : NaN, to: next });
      (config as unknown as Record<string, number>)[field] = next;
    }
  }

  // Les tableaux doivent avoir la bonne longueur, sinon un preset de huit
  // sous-populations reduit a deux garde huit optimums et le moteur le refuse.
  const demes = config.demes;
  if (!Array.isArray(config.optimum) || config.optimum.length !== demes) {
    const optimum = Array.from({ length: demes }, (_, index) => config.optimum?.[index] ?? 0);
    (config as SoucheConfig).optimum = optimum;
  }

  return { config, adjustments };
}
