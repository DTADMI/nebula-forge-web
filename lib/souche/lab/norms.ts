/**
 * Normes et attendus : l'objet qui manquait a la punition.
 *
 * POURQUOI CE MODULE
 * Une punition n'est pas une agression : c'est un cout inflige a quelqu'un qui a MANQUE A UN
 * ATTENDU. Sans la notion d'attendu, un modele ne peut produire que de la violence et de la
 * vengeance, jamais de la sanction. C'est la difference entre « je te frappe parce que j'ai
 * faim » et « je te frappe parce que tu n'as pas partage alors que la nourriture abondait ».
 *
 * ET UN ATTENDU DOIT ETRE CONTEXTUEL
 * Attendre le partage quand la nourriture manque est une norme suicidaire : elle punirait
 * chacun pour avoir survecu. Un attendu n'existe donc que dans un contexte declare, et le
 * module refuse de juger hors contexte. C'est ce qui distingue une norme d'un caprice.
 */
export type Context = "abundant" | "scarce";
export type Deed = "shared" | "stole" | "helped" | "ignored" | "attacked";

export interface Expectation {
  id: string;
  /** Contexte ou l'attendu s'applique. */
  when: Context;
  /** Ce qui est attendu. */
  expected: "share" | "help";
  /** Gravite de la violation, de 0 a 1 : elle pondere la punition, pas la colere. */
  weight: number;
}

export const EXPECTATIONS: Expectation[] = [
  { id: "share-when-abundant", when: "abundant", expected: "share", weight: 0.6 },
  { id: "help-when-injured", when: "scarce", expected: "help", weight: 0.9 },
];

export type Judgement = "met" | "violated" | "no-expectation";

/**
 * Juge un acte dans un contexte. Un acte hors contexte ne produit AUCUN jugement : c'est la
 * regle qui empeche de punir la survie.
 */
export function judge(context: Context, deed: Deed): { judgement: Judgement; expectation: Expectation | null } {
  const expected = EXPECTATIONS.find((entry) => entry.when === context);
  if (!expected) return { judgement: "no-expectation", expectation: null };
  // Un attendu ne juge que les actes de sa FAMILLE. Sans cette regle, voler pendant une
  // disette violait l'attendu d'entraide, donc la faim devenait punissable : c'est exactement
  // la norme suicidaire que ce module doit empecher.
  const family = expected.expected === "share" ? ["shared", "stole"] : ["helped", "ignored"];
  if (!family.includes(deed)) return { judgement: "no-expectation", expectation: null };
  const met =
    (expected.expected === "share" && deed === "shared") ||
    (expected.expected === "help" && deed === "helped");
  return { judgement: met ? "met" : "violated", expectation: expected };
}

export interface SanctionVerdict {
  allowed: boolean;
  reason: string;
  /** Cout de la sanction, proportionnel a la gravite de la violation. */
  costMultiplier: number;
}

/**
 * Une sanction n'est possible que si les trois conditions sont reunies : un attendu viole, un
 * souvenir du partenaire, et les moyens de payer. Il en manque une, et ce n'est pas une
 * sanction, c'est une humeur.
 */
export function maySanction(input: {
  judgement: Judgement;
  expectation: Expectation | null;
  remembersPartner: boolean;
  canPay: boolean;
}): SanctionVerdict {
  if (input.judgement !== "violated") {
    return { allowed: false, reason: "aucun attendu viole : il n'y a rien a sanctionner", costMultiplier: 0 };
  }
  if (!input.remembersPartner) {
    return { allowed: false, reason: "partenaire oublie : une sanction sans memoire est une agression au hasard", costMultiplier: 0 };
  }
  if (!input.canPay) {
    return { allowed: false, reason: "moyens insuffisants : la sanction coute, et un affame ne sanctionne pas", costMultiplier: 0 };
  }
  return { allowed: true, reason: `sanction proportionnee (gravite ${input.expectation?.weight ?? 0})`, costMultiplier: input.expectation?.weight ?? 0.5 };
}
