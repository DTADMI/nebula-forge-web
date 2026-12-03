/**
 * Catalogue des fonctionnalites du laboratoire d'evolution.
 *
 * POURQUOI UN CATALOGUE EN CODE ET PAS UNE LISTE DANS UN DOCUMENT
 * Une liste de fonctionnalites dans un document ne peut pas echouer. Celle-ci le peut :
 * le test refuse une fonctionnalite sans question, une fonctionnalite sans exigence
 * declaree, un doublon d'identifiant, ou un ordre troue. C'est la meme discipline que le
 * RAF, appliquee aux modes d'un ecran.
 *
 * Chaque fonctionnalite porte :
 * - `question` : ce qu'elle permet de comprendre. Une fonctionnalite qui ne repond a
 *   aucune question n'est pas un mode, c'est un bouton ;
 * - `requires` : la donnee sans laquelle elle mentirait ;
 * - `cost` : la classe de cout, pour decider ce qui passe dans une image ;
 * - `flag` : le drapeau qui la rend reversible, parce qu'un mode neuf peut couter une
 *   image entiere sur une machine faible et cela se mesure en production.
 */
export type LabRequirement =
  | "identity"        // identifiant stable d'un individu
  | "phenotype"       // traits mesurables d'un individu
  | "species"         // classification d'espece (n'existe pas encore)
  | "timeline"        // instantanes successifs bornes
  | "exchange-format" // format d'echange versionne
  | "biomes";         // champ de ressource par zone

export type LabCost = "nul" | "faible" | "moyen" | "eleve";

export interface LabFeature {
  id: string;
  label: string;
  question: string;
  unit: string;
  requires: LabRequirement[];
  cost: LabCost;
  flag: string;
  order: number;
}

export const LAB_FEATURES: LabFeature[] = [
  { id: "hold", label: "Figer l'image", question: "Que voit-on quand rien ne bouge ?", unit: "etat", requires: [], cost: "nul", flag: "lab.hold", order: 1 },
  { id: "speed", label: "Vitesse de simulation", question: "La tendance tient-elle sur une longue duree ?", unit: "pas par seconde", requires: [], cost: "nul", flag: "lab.speed", order: 2 },
  { id: "focus", label: "Suivre un individu", question: "Que fait cet individu, et que devient sa lignee ?", unit: "individu", requires: ["identity"], cost: "faible", flag: "lab.focus", order: 3 },
  { id: "follow", label: "Camera qui suit", question: "Ou va le sujet, sans le perdre ?", unit: "position", requires: ["identity"], cost: "faible", flag: "lab.focus", order: 4 },
  { id: "trait-focus", label: "Isoler un trait", question: "Qui porte ce trait, et a quelle frequence ?", unit: "trait", requires: ["phenotype"], cost: "faible", flag: "lab.trait", order: 5 },
  { id: "trait-evolution", label: "Evolution des traits", question: "La distribution change-t-elle, ou seulement la moyenne ?", unit: "distribution par generation", requires: ["phenotype"], cost: "faible", flag: "lab.traits", order: 6 },
  { id: "export", label: "Exporter une population", question: "Que faut-il conserver pour rejouer la meme chose ailleurs ?", unit: "population", requires: ["exchange-format"], cost: "moyen", flag: "lab.io", order: 7 },
  { id: "import", label: "Importer une population", question: "Que se passe-t-il quand une population etrangere arrive ?", unit: "population", requires: ["exchange-format"], cost: "moyen", flag: "lab.io", order: 8 },
  { id: "replay", label: "Rejouer une sequence", question: "Comment en est-on arrive la ?", unit: "instantane", requires: ["timeline"], cost: "eleve", flag: "lab.replay", order: 9 },
  { id: "battle-royale", label: "Populations en concurrence", question: "Quelle population gagne, et a quel cout ?", unit: "population", requires: ["identity"], cost: "eleve", flag: "lab.royale", order: 10 },
  { id: "biomes", label: "Biomes simples ou multiples", question: "L'adaptation locale suffit-elle a separer deux populations ?", unit: "zone", requires: ["biomes"], cost: "eleve", flag: "lab.biomes", order: 11 },
  { id: "species-focus", label: "Isoler une espece", question: "Quelle part du vivant est cette espece, et ou est-elle ?", unit: "espece", requires: ["species"], cost: "moyen", flag: "lab.species", order: 12 },
  { id: "run-and-watch", label: "Tourner et intervenir", question: "Que se passe-t-il quand on explore en changeant les conditions ?", unit: "execution guidee", requires: [], cost: "nul", flag: "lab.runModes", order: 13 },
  { id: "run-then-watch", label: "Lancer puis regarder", question: "Qu'arrive-t-il quand personne n'intervient ?", unit: "execution non guidee", requires: ["timeline"], cost: "moyen", flag: "lab.runModes", order: 14 },
];

export interface FeatureAvailability {
  available: LabFeature[];
  blocked: Array<{ feature: LabFeature; missing: LabRequirement[] }>;
}

/** Ce qui est disponible avec les donnees presentes, et ce qui manque, nommement. */
export function availableFeatures(provided: readonly LabRequirement[]): FeatureAvailability {
  const have = new Set(provided);
  const available: LabFeature[] = [];
  const blocked: Array<{ feature: LabFeature; missing: LabRequirement[] }> = [];
  for (const feature of [...LAB_FEATURES].sort((a, b) => a.order - b.order)) {
    const missing = feature.requires.filter((requirement) => !have.has(requirement));
    if (missing.length === 0) available.push(feature);
    else blocked.push({ feature, missing });
  }
  return { available, blocked };
}
