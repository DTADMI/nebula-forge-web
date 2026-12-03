/**
 * Strategies emergentes et briques necessaires : le garde-fou de l'emergence.
 *
 * POURQUOI CE MODULE
 * On ne simule pas une strategie, on simule des conditions. Une strategie qui n'a pas ses
 * briques ne peut pas apparaitre, et pretendre le contraire produit une animation, pas une
 * demonstration. Ce module declare, pour chaque strategie, les briques SANS lesquelles elle
 * est impossible, et il nomme ce qui manque.
 *
 * La lecon la plus importante est celle de la reciprocite : sans MEMOIRE D'INTERACTION et
 * sans IDENTITE DE PARTENAIRE, il ne peut y avoir ni punition, ni recompense, ni
 * cooperation conditionnelle. Deux individus qui se croisent et s'oublient ne peuvent pas
 * se punir : la punition est un cout inflige a quelqu'un dont on se souvient.
 */
export type Brick =
  | "identity"            // identifiant stable d'un individu
  | "kinship"             // pedigree, donc parente exacte
  | "age"                 // age et longevite
  | "energy"              // metabolisme et budget energetique
  | "food-items"          // aliments consommables avec energie declaree
  | "carcass"             // cadavres persistants et decomposition
  | "disease"             // contagion et cout sanitaire
  | "biomes"              // ressources reparties par zone
  | "attack"              // action de blesser ou tuer
  | "escape"              // action de fuir, et detection de la menace
  | "signal"              // emission percue par d'autres (cri, posture, marque)
  | "interaction-memory"  // se souvenir d'un partenaire et de l'issue
  | "space"               // proximite et rencontre possible
  | "nest"                // site de reproduction et de soins
  | "philopatry"          // tendance a rester au lieu de naissance
  | "generation-overlap"  // les parents survivent a leurs jeunes
  | "division-of-labour"; // des roles differents, non interchangeables

export interface Strategy {
  id: string;
  label: string;
  /** Ce qu'on observerait si la strategie apparait, en une phrase verifiable. */
  signature: string;
  requires: Brick[];
}

export const STRATEGIES: Strategy[] = [
  {
    id: "predation",
    label: "Predation",
    signature: "un individu blesse ou tue un autre pour s'approprier son energie",
    requires: ["identity", "energy", "attack", "space"],
  },
  {
    id: "predator-avoidance",
    label: "Evitement du predateur",
    signature: "un individu detecte une menace et s'eloigne avant le contact",
    requires: ["identity", "energy", "escape", "space"],
  },
  {
    id: "resource-defence",
    label: "Defense d'une ressource",
    signature: "un individu empeche un autre d'acceder a une ressource convoitee",
    requires: ["identity", "energy", "food-items", "attack", "space"],
  },
  {
    id: "cannibalism",
    label: "Cannibalisme",
    signature: "un individu consomme un cadavre de sa propre espece",
    requires: ["identity", "energy", "carcass", "kinship"],
  },
  {
    id: "tolerance",
    label: "Tolerance (societe de proximite)",
    signature: "des individus partagent une ressource sans conflit",
    requires: ["identity", "energy", "food-items", "space"],
  },
  {
    id: "signalled-coordination",
    label: "Coordination par signal",
    signature: "un signal modifie le comportement d'un autre individu de facon reproductible",
    requires: ["identity", "signal", "space"],
  },
  {
    id: "cooperation",
    label: "Cooperation",
    signature: "deux individus obtiennent ensemble plus qu'en agissant seuls",
    requires: ["identity", "energy", "space", "interaction-memory"],
  },
  {
    id: "reciprocity",
    label: "Reciprocite (don conditionnel)",
    signature: "un individu aide preferentiellement ceux qui l'ont aide",
    requires: ["identity", "energy", "space", "interaction-memory"],
  },
  {
    id: "punishment",
    label: "Punition",
    signature: "un cout est inflige a un partenaire qui a manque a un attendu",
    requires: ["identity", "energy", "attack", "space", "interaction-memory"],
  },
  {
    id: "reward",
    label: "Recompense",
    signature: "un benefice est accorde preferentiellement a un partenaire qui a cooperé",
    requires: ["identity", "energy", "food-items", "space", "interaction-memory"],
  },
  {
    id: "kin-altruism",
    label: "Altruisme entre proches",
    signature: "un cout est paye au benefice d'un proche, plus souvent qu'au benefice d'un inconnu",
    requires: ["identity", "energy", "kinship", "space"],
  },
  {
    id: "parental-care",
    label: "Soins parentaux",
    signature: "un adulte depense de l'energie au benefice d'un jeune dependant",
    requires: ["identity", "energy", "kinship", "nest", "generation-overlap"],
  },
  {
    id: "eusociality",
    label: "Eusocialite",
    signature: "une caste renonce a se reproduire au benefice d'une colonie qui eleve des jeunes",
    requires: ["identity", "energy", "kinship", "nest", "philopatry", "generation-overlap", "division-of-labour"],
  },
];

export interface EmergenceVerdict {
  possible: boolean;
  missing: Brick[];
}

export function canEmerge(strategy: Strategy, present: readonly Brick[]): EmergenceVerdict {
  const have = new Set(present);
  const missing = strategy.requires.filter((brick) => !have.has(brick));
  return { possible: missing.length === 0, missing };
}

/** Ce que les briques presentes permettent deja, et ce qu'elles n'autorisent pas encore. */
export function emergentLandscape(present: readonly Brick[]): {
  possible: Strategy[];
  blocked: Array<{ strategy: Strategy; missing: Brick[] }>;
} {
  const possible: Strategy[] = [];
  const blocked: Array<{ strategy: Strategy; missing: Brick[] }> = [];
  for (const strategy of STRATEGIES) {
    const verdict = canEmerge(strategy, present);
    if (verdict.possible) possible.push(strategy);
    else blocked.push({ strategy, missing: verdict.missing });
  }
  return { possible, blocked };
}
