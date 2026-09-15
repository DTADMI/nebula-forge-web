/**
 * Types partagés pour les simulateurs électoraux Nebula Forge.
 *
 * Ces simulateurs comparent les programmes des partis politiques (élections
 * provinciales et municipales) et estiment leur impact financier sur la vie
 * quotidienne d'une personne, selon sa situation personnelle.
 *
 * IMPORTANT - honnêteté du modèle :
 *   Les chiffres sont des ESTIMATIONS simplifiées, calculées à partir des
 *   promesses publiques des partis (cadres financiers, communiqués, couverture
 *   médiatique). Ce ne sont ni des conseils financiers ni des prédictions
 *   exactes. Les fourchettes (low/high) reflètent l'incertitude des plateformes.
 */

export interface LocaleText {
  fr: string;
  en: string;
}

/** Situation personnelle de l'utilisateur·rice, entièrement modifiable. */
export interface UserProfile {
  /** Revenu brut du ménage, en $/an. */
  householdIncome: number;
  /** Nombre d'adultes (1 ou 2) - sert aux calculs d'impôt par personne. */
  adults: number;
  /** Locataire ou propriétaire. */
  housingStatus: "renter" | "owner";
  /** Loyer mensuel (locataire) OU hypothèque+taxes+condo (propriétaire). */
  monthlyHousingCost: number;
  /** Enfants de moins de 5 ans (impact services de garde). */
  childrenUnder5: number;
  /** Âge de la personne (impact retraite, primo-accédants, etc.). */
  age: number;
  /** Région de résidence. */
  region: "montreal" | "urban" | "rural";
  /** Nombre de voitures du ménage. */
  carsOwned: number;
}

export type ImpactConfidence = "high" | "medium" | "low";

/** Estimation de l'impact annuel d'une mesure sur le ménage. */
export interface ImpactEstimate {
  /** Gain (+) ou coût (-) net annuel, en $/an. 0 = impact indirect ou qualitatif. */
  annualDollars: number;
  /** Fourchette basse de l'estimation. */
  low: number;
  /** Fourchette haute de l'estimation. */
  high: number;
  /** Niveau de confiance dans le chiffrage. */
  confidence: ImpactConfidence;
  /** Explication concise, pour la personne, pas pour un économiste. */
  note: LocaleText;
}

/** Fonction qui calcule l'impact d'une mesure pour un profil donné. */
export type ImpactFn = (p: UserProfile) => ImpactEstimate;

export interface PartyMeasure {
  id: string;
  /** Catégorie (id d'ElectionCategory). */
  category: string;
  /** Terme du glossaire à lier (id de GlossaryTerm). Sert au tooltip de définition et au lien vers la page glossaire. */
  glossary?: string;
  label: LocaleText;
  description: LocaleText;
  impact: ImpactFn;
}

export interface Party {
  id: string;
  name: LocaleText;
  leader: LocaleText;
  /** Couleur hex de la formation (affichage uniquement). */
  color: string;
  /** Positionnement éditorial en une phrase. */
  positioning: LocaleText;
  /** Slogan / angle de campagne. */
  tagline: LocaleText;
  /** Chiffres clés du programme (affichés dans le comparatif). */
  highlights: LocaleText[];
  measures: PartyMeasure[];
}

export interface ElectionCategory {
  id: string;
  label: LocaleText;
  icon: string;
}

export interface Source {
  label: string;
  url: string;
}

export interface ElectionScenario {
  id: string;
  title: LocaleText;
  subtitle: LocaleText;
  electionDate: LocaleText;
  jurisdiction: LocaleText;
  disclaimer: LocaleText;
  categories: ElectionCategory[];
  parties: Party[];
  sources: Source[];
}

/** Fabrique d'estimation d'impact avec fourchettes. */
export function impact(
  annualDollars: number,
  note: LocaleText,
  confidence: ImpactConfidence = "medium",
  low?: number,
  high?: number,
): ImpactEstimate {
  const lo = low ?? annualDollars * 0.5;
  const hi = high ?? annualDollars * 1.5;
  return { annualDollars, low: lo, high: hi, confidence, note };
}

/** Impact qualitatif uniquement (pas de chiffrage fiable). */
export function qualitative(note: LocaleText): ImpactEstimate {
  return { annualDollars: 0, low: 0, high: 0, confidence: "low", note };
}
