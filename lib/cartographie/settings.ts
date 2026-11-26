import { limit } from "./limits";

/**
 * Etat des reglages d'affichage, hors du composant.
 *
 * POURQUOI CE FICHIER EXISTE
 * Les bornes des curseurs etaient recopiees en dur dans le composant (6 a 28, 1 a 8,
 * 80 a 320, 10 a 500) : deux sources pour la meme verite, donc une derive garantie le
 * jour ou le registre change. Elles sont lues ici depuis `limits.ts`, et un test
 * verifie que les valeurs par defaut tiennent dans les bornes.
 */
export interface MapSettings {
  nodeSize: number;
  edgeThickness: number;
  spacing: number;
  displayLimit: number;
  autoRotate: boolean;
  showLabels: boolean;
  showEdgeLabels: boolean;
  showLegend: boolean;
  /** Regroupement par groupe : un noeud par groupe, au-dela du seuil lisible. */
  aggregate: boolean;
}

export const DEFAULT_SETTINGS: MapSettings = {
  nodeSize: 22,
  edgeThickness: 2,
  spacing: 190,
  displayLimit: limit("display.default"),
  autoRotate: false,
  showLabels: true,
  showEdgeLabels: true,
  showLegend: true,
  aggregate: false,
};

/** Bornes des curseurs, toutes lues depuis le registre. */
export const SLIDER_BOUNDS = {
  nodeSize: { min: limit("nodeSize.min"), max: limit("nodeSize.max"), step: 2 },
  edgeThickness: { min: limit("edgeThickness.min"), max: limit("edgeThickness.max"), step: 1 },
  spacing: { min: limit("spacing.min"), max: limit("spacing.max"), step: 10 },
  displayLimit: { min: limit("display.min"), max: limit("display.max"), step: 10 },
} as const;
