/**
 * Registre des limites du visualiseur relationnel.
 *
 * POURQUOI UN SEUL FICHIER
 * Une limite dispersee en dix endroits derive : le schema refuse a 500, le curseur
 * s'arrete a 200, la documentation annonce 1000, et personne ne sait plus laquelle
 * est vraie. Ici chaque limite a UN endroit, une valeur, et sa RAISON chiffree.
 * `tests/unit/cartographie-limits.test.ts` verifie que la documentation porte
 * exactement ces valeurs : changer une limite sans changer le document casse le test.
 *
 * COMMENT LES VALEURS ONT ETE CHOISIES (mesure du 2026-11-26, Node 26, cette station)
 * Mise en page par forces, liens = 3 par personne :
 *   25 personnes  4 ms |  50  13 ms | 100  26 ms | 200  60 ms | 500 315 ms | 800 677 ms
 * Analyse d'un fichier JSON : 2000 personnes / 6000 liens en 2 ms. L'analyse n'est
 * donc jamais le probleme : c'est la simulation de forces, en O(n^2) par iteration.
 * Les plafonds se deduisent de ces nombres, pas d'une impression.
 */

export interface Limit {
  /** Valeur appliquee par le code. */
  value: number;
  /** Unite affichee dans la documentation. */
  unit: string;
  /** Pourquoi cette valeur, en une phrase verifiable. */
  why: string;
}

export const LIMITS = {
  /**
   * Groupes déclarés dans la matrice. Mesuré le 2026-12-01 : le coût du mode ne dépend
   * pas du nombre de personnes mais du carré du nombre de groupes (8 groupes = 64
   * cellules, 24 = 576, 40 = 1600). Sans borne, 300 groupes demanderaient 90 000
   * cellules dans le DOM, donc la borne vit ici et pas dans une impression.
   */
  "groups.matrix": {
    value: 40,
    unit: "groupes",
    why:
      "Au-dela de 40 groupes, la matrice dépasse 1 600 cellules et cesse d'être lisible : la vue agrège les groupes les plus petits sous « autres ».",
  },

  "people.hard": {
    value: 1200,
    unit: "personnes",
    why: "mesure du 2026-12-01 (options par defaut, 3 liens par personne) : 413 ms par recalcul a 1 200 personnes, contre 1 244 ms a 2 000 ; au-dela de 1 200 un recalcul depasse la seconde et la carte ne repond plus",
  },
  "people.trend": {
    value: 500,
    unit: "personnes",
    why: "au-dela de 500 personnes, aucun nom ne se retrouve et aucune structure ne se percoit : le mode Tendances devient le mode par defaut et le detail par noeud n'est plus disponible, parce qu'il serait faux et non pas seulement lent",
  },
  "people.soft": {
    value: 200,
    unit: "personnes",
    why: "mesure : 60 ms par recalcul a 200 personnes, derniere valeur ou un reglage reste instantane a l'oeil",
  },
  "people.aggregate": {
    value: 60,
    unit: "personnes",
    why: "au-dela de 60 noeuds sur une toile de 900 x 560, les etiquettes se chevauchent : c'est le seuil ou le regroupement est propose",
  },
  "relations.hard": {
    value: 2000,
    unit: "liens",
    why: "quatre liens par personne au plafond dur : au-dela, un fichier decrit un reseau, pas une carte lisible",
  },
  "relations.soft": {
    value: 600,
    unit: "liens",
    why: "trois liens par personne a la limite douce : au-dela, la compression des liens paralleles est appliquee",
  },
  "display.min": {
    value: 10,
    unit: "noeuds",
    why: "en dessous de 10, le plafond d'affichage ne montre plus une structure : il cache le document",
  },
  "display.default": {
    value: 200,
    unit: "noeuds",
    why: "la limite douce : 60 ms par recalcul, et une carte encore lisible sur un ecran de portable",
  },
  "display.max": {
    value: 500,
    unit: "noeuds",
    why: "le plafond dur : au-dela, 315 ms de recalcul et une toile saturee",
  },
  "layout.iterations": {
    value: 320,
    unit: "iterations",
    why: "au-dela de 320, la simulation ne deplace plus les noeuds de facon visible (refroidissement termine)",
  },
  "layout.iterations.min": {
    value: 80,
    unit: "iterations",
    why: "en dessous, la disposition reste en cercle : les noeuds ne se sont pas repousses",
  },
  "layout.budget": {
    value: 20,
    unit: "millions de paires calculees",
    why: "budget total : 500 personnes x 160 iterations = 20 M de paires, soit environ 160 ms mesurees",
  },
  "zoom.min": {
    value: 0.15,
    unit: "facteur",
    why: "a 15 %, un noeud de 22 px mesure 3 px et les etiquettes s'effacent : en dessous, on ne lit plus rien, on voit une poussiere",
  },
  "zoom.max": {
    value: 6,
    unit: "facteur",
    why: "au-dela de 6, le trait est plus epais que la distance entre deux noeuds : aucun detail supplementaire n'apparait",
  },
  "nodeSize.min": {
    value: 6,
    unit: "px",
    why: "6 px de diametre reste une cible de 3,5 px de rayon, soit la plus petite cible encore atteignable au doigt",
  },
  "nodeSize.max": {
    value: 28,
    unit: "px",
    why: "au-dela, deux noeuds voisins se touchent et les noms se chevauchent : la taille masque la structure",
  },
  "edgeThickness.min": {
    value: 1,
    unit: "px",
    why: "sous 1 px, un trait n'est plus dessine de facon fiable apres projection",
  },
  "edgeThickness.max": {
    value: 8,
    unit: "px",
    why: "au-dela, un lien ressemble a un faisceau et masque les liens qu'il croise",
  },
  "spacing.min": {
    value: 80,
    unit: "px",
    why: "en dessous, les noeuds se superposent : l'espacement n'a plus d'effet visible",
  },
  "spacing.max": {
    value: 320,
    unit: "px",
    why: "au-dela, la carte se disperse au point qu'un ajustement de zoom ramene tout a la taille d'origine",
  },
  "legend.max": {
    value: 120,
    unit: "entrees",
    why: "la legende dessinee occupe 20 px par entree : 120 entrees remplissent deja une toile de 560 px de haut",
  },
  "import.bytes": {
    value: 8_388_608,
    unit: "octets",
    why: "un document au plafond dur pese environ 100 Ko : 8 Mo laisse 80 fois la marge et n'arrete que les erreurs de fichier",
  },
  "import.rows": {
    value: 2000,
    unit: "lignes CSV",
    why: "une ligne CSV est un lien : la limite est celle des liens, pour que l'erreur arrive avant l'analyse",
  },
  "name.max": {
    value: 200,
    unit: "caracteres",
    why: "au-dela, une etiquette plus longue que la toile ne peut pas etre dessinee sans troncature trompeuse",
  },
  "notes.max": {
    value: 4000,
    unit: "caracteres",
    why: "les notes ne sont pas dessinees : la limite protege le fichier exporte, pas la carte",
  },
  "query.max": {
    value: 120,
    unit: "caracteres",
    why: "une recherche plus longue que n'importe quel nom ne peut rien trouver : elle est tronquee sans changer le resultat",
  },
  "tree.depth": {
    value: 12,
    unit: "niveaux",
    why: "un arbre de 12 niveaux depasse deja la hauteur d'un ecran ; la limite coupe une boucle infinie qui ferait exploser le rendu",
  },
  "export.width": {
    value: 2000,
    unit: "px",
    why: "au-dela, le fichier PNG depasse plusieurs megaoctets sans gagner en lisibilite imprimee",
  },
  "export.height": {
    value: 1250,
    unit: "px",
    why: "format 16:10, celui des captures et des diapositives du studio",
  },
} as const satisfies Record<string, Limit>;

export type LimitId = keyof typeof LIMITS;

/** Valeur numerique d'une limite, sans passer par une assertion de type. */
export function limit(id: LimitId): number {
  return LIMITS[id].value;
}

export const GROUPS_MATRIX = limit("groups.matrix");
export const PEOPLE_HARD = limit("people.hard");
export const PEOPLE_SOFT = limit("people.soft");
export const PEOPLE_TREND = limit("people.trend");
export const PEOPLE_AGGREGATE = limit("people.aggregate");
export const RELATIONS_HARD = limit("relations.hard");
export const RELATIONS_SOFT = limit("relations.soft");
export const DISPLAY_MIN = limit("display.min");
export const DISPLAY_DEFAULT = limit("display.default");
export const DISPLAY_MAX = limit("display.max");
export const ZOOM_MIN = limit("zoom.min");
export const ZOOM_MAX = limit("zoom.max");
export const TREE_DEPTH = limit("tree.depth");
export const IMPORT_BYTES = limit("import.bytes");

/**
 * Nombre d'iterations de la simulation pour un document de `count` noeuds.
 *
 * Le cout d'une iteration est en n^2/2 : garder 320 iterations a 500 noeuds
 * couterait 40 M de paires, soit 315 ms a chaque reglage. On depense donc un
 * BUDGET constant : beaucoup d'iterations sur un petit document (une disposition
 * bien detachee) et moins sur un gros (une disposition correcte, tout de suite).
 */
export function layoutIterations(count: number): number {
  const max = limit("layout.iterations");
  const min = limit("layout.iterations.min");
  if (count < 2) return min;
  const pairs = (count * (count - 1)) / 2;
  const budget = limit("layout.budget") * 1_000_000;
  return Math.min(max, Math.max(min, Math.round(budget / pairs)));
}
