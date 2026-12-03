/**
 * Masse, cout du mouvement et compromis des sens.
 *
 * D'OU VIENNENT CES REGLES
 * Deux observations de terrain, verifiees sur des simulations publiques :
 * - « un gros corps brûle moins d'energie par kilo qu'un petit : un elephant mange moins
 *   pour sa taille qu'une souris » (relation de Kleiber, exposant 0,75) ;
 * - « etre vivant coute un peu chaque seconde ; se deplacer coute plus » : c'est ce qui fait
 *   qu'un predateur peut devenir une PIERRE, immobile, qui attend que la proie lui marche
 *   dessus. Un modele qui ne facture pas le mouvement ne peut pas produire cette strategie,
 *   il produit des chasseurs eternels.
 *
 * Ces deux regles sont donc des BRIQUES, pas des comportements : elles rendent l'embuscade
 * possible et couteuse, et c'est la selection qui decide.
 */
export interface Body {
  /** Masse corporelle, en kilogrammes. */
  massKg: number;
  /** Energie de base par kilo et par jour, en kilocalories. */
  baseKcalPerKg: number;
}

/** Depense metabolique journaliere : base x masse^0,75 (Kleiber). */
export function metabolicRate(body: Body): number {
  return body.baseKcalPerKg * Math.pow(Math.max(0.001, body.massKg), 0.75);
}

/** Cout par kilo : il DECROIT avec la masse, et c'est tout l'interet du parametre. */
export function kcalPerKg(body: Body): number {
  return metabolicRate(body) / Math.max(0.001, body.massKg);
}

/** Cout d'un deplacement : proportionnel a la masse et a la distance. */
export function movementCost(body: Body, metres: number, factor = 0.8): number {
  return factor * body.massKg * Math.max(0, metres);
}

export interface Vision {
  /** Champ de vision, en degres. */
  widthDegrees: number;
  /** Portee, en metres. */
  rangeMetres: number;
}

/**
 * Compromis des sens : avec une « surface » d'investissement donnee, elargir le champ
 * retrecit la portee. Le produit reste constant A INVESTISSEMENT EGAL, ce qui rend le
 * compromis verifiable : on ne peut pas gagner sur les deux axes, et un modele qui le
 * permettrait n'aurait pas de cout, donc pas de selection.
 */
export function visionAllocation(investment: number, widthFraction = 0.5): Vision {
  const surface = Math.max(0.1, investment) * 360 * 50; // echelle : 1 = 360 deg x 50 m
  const share = Math.min(0.99, Math.max(0.01, widthFraction));
  const width = Math.min(360, Math.sqrt(surface) * (share / 0.5));
  return { widthDegrees: width, rangeMetres: surface / width };
}

/**
 * Embuscade contre poursuite : rende l'avantage de l'immobilite quand la proie est dense et
 * que se deplacer coute cher. Le calcul est volontairement simple et il est verifie par test.
 */
export function ambushAdvantage(input: {
  preyDensity: number;
  body: Body;
  attackGain: number;
  pursuitMetres: number;
  contactRatePerDay: number;
}): { ambush: number; pursuit: number; better: "ambush" | "pursuit" } {
  const { preyDensity, body, attackGain, pursuitMetres, contactRatePerDay } = input;
  // embuscade : les contacts arrivent seuls, la densite les porte
  const ambush = preyDensity * contactRatePerDay * attackGain - metabolicRate(body) / 365;
  // poursuite : il faut payer le deplacement, mais on choisit ses proies
  const pursuit = Math.max(0, preyDensity - 0.2) * contactRatePerDay * attackGain * 1.4 - metabolicRate(body) / 365 - movementCost(body, pursuitMetres);
  return { ambush, pursuit, better: ambush >= pursuit ? "ambush" : "pursuit" };
}
