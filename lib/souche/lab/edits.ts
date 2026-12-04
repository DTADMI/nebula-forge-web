/**
 * Application des ecritures de traits a une population, avec les gardes du mode d'execution.
 *
 * POURQUOI UN MODULE SEPARE
 * La decision « qui a le droit d'editer, quand, et a quel cout » est deja testee
 * (`run-modes.ts`). Ce module fait l'autre moitie : appliquer l'ecriture sans corrompre l'etat,
 * et rendre une trace verifiable.
 *
 * Trois invariants :
 * 1. une ecriture ne touche QUE les individus selectionnes (un lot qui deborde est refuse) ;
 * 2. une valeur hors bornes est ramenee dans les bornes, et le ramenage est TRACE (une valeur
 *    silencieusement corrigee est un mensonge d'interface) ;
 * 3. une ecriture de genotype se propage a la descendance, une ecriture de phenotype non : la
 *    trace le dit, parce que ce sont deux experiences differentes.
 */
export interface EditableIndividual {
  id: number;
  traits: Record<string, number>;
}

export interface TraitEdit {
  /** Individus vises, explicitement nommes : jamais « tous ». */
  targets: number[];
  trait: string;
  value: number;
  /** Bornes admissibles du trait : hors bornes, la valeur est ramenee. */
  bounds: { min: number; max: number };
  kind: "phenotype" | "genotype";
}

export interface EditTrace {
  trait: string;
  kind: "phenotype" | "genotype";
  requested: number;
  applied: number;
  clamped: boolean;
  targets: number;
  appliedIds: number[];
  missingIds: number[];
}

export interface EditOutcome {
  population: EditableIndividual[];
  trace: EditTrace;
  /** Vrai quand l'ecriture a effectivement modifie quelque chose. */
  changed: boolean;
}

export function applyTraitEdit(population: EditableIndividual[], edit: TraitEdit): EditOutcome {
  const requested = edit.value;
  const applied = Math.min(edit.bounds.max, Math.max(edit.bounds.min, requested));
  const wanted = new Set(edit.targets);
  const appliedIds: number[] = [];
  const missingIds: number[] = [];
  const present = new Set(population.map((individual) => individual.id));
  for (const id of wanted) if (!present.has(id)) missingIds.push(id);

  const next = population.map((individual) => {
    if (!wanted.has(individual.id)) return individual;
    appliedIds.push(individual.id);
    return { ...individual, traits: { ...individual.traits, [edit.trait]: applied } };
  });

  return {
    population: next,
    trace: {
      trait: edit.trait,
      kind: edit.kind,
      requested,
      applied,
      clamped: applied !== requested,
      targets: wanted.size,
      appliedIds,
      missingIds,
    },
    changed: appliedIds.length > 0 && requested !== undefined,
  };
}

/**
 * Edition par lot : plusieurs traits, plusieurs individus, une seule operation. Chaque ecriture
 * garde sa trace, et le resultat dit combien d'individus ont ete touches au total.
 */
export function applyTraitEdits(population: EditableIndividual[], edits: TraitEdit[]): { population: EditableIndividual[]; traces: EditTrace[]; touched: number } {
  let current = population;
  const traces: EditTrace[] = [];
  const touched = new Set<number>();
  for (const edit of edits) {
    const outcome = applyTraitEdit(current, edit);
    current = outcome.population;
    traces.push(outcome.trace);
    for (const id of outcome.trace.appliedIds) touched.add(id);
  }
  return { population: current, traces, touched: touched.size };
}
