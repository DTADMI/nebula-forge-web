import type { SimulationState } from "./types";

/**
 * Vue aplatie de l'etat, sans migration du moteur.
 *
 * POURQUOI CETTE ETAPE AVANT TOUT WORKER
 * Un `ArrayBuffer` ne se transfere a un worker que s'il porte les donnees. Or l'etat
 * courant est un tableau d'objets avec un `Uint8Array` par individu et un generateur
 * aleatoire a closures : rien de tout cela ne se clone. Aplatir EST la precondition du
 * transfert sans copie.
 *
 * Ce que ce module ne fait PAS, volontairement : il ne remplace pas le moteur, il ne
 * change pas le RNG, il ne change aucune sequence aleatoire. C'est un ALLER-RETOUR
 * verifiable, et c'est tout. Une migration qui touche le RNG change la biologie produite
 * pour une meme graine : elle se decide separement, avec des empreintes versionnees.
 */
export interface FlatState {
  count: number;
  /** Longueur d'un genotype, en octets. Toutes les tranches ont la meme taille. */
  loci: number;
  ids: Int32Array;
  demes: Int32Array;
  /** Genotypes mis bout a bout : l'individu i occupe [i * loci, (i + 1) * loci). */
  genotypes: Uint8Array;
  generation: number;
  nextId: number;
}

export function flattenState(state: SimulationState): FlatState {
  const count = state.individuals.length;
  const loci = count === 0 ? 0 : state.individuals[0]!.genotype.length;
  const flat: FlatState = {
    count,
    loci,
    ids: new Int32Array(count),
    demes: new Int32Array(count),
    genotypes: new Uint8Array(count * loci),
    generation: state.generation,
    nextId: state.nextId,
  };
  for (let index = 0; index < count; index += 1) {
    const individual = state.individuals[index]!;
    if (individual.genotype.length !== loci) {
      throw new Error(`genotype de longueur ${individual.genotype.length}, attendu ${loci} : l'aplatissement exige une taille fixe`);
    }
    flat.ids[index] = individual.id;
    flat.demes[index] = individual.deme;
    flat.genotypes.set(individual.genotype, index * loci);
  }
  return flat;
}

/** Reconstruit des individus a partir de la vue aplatie, sans toucher au generateur. */
export function unflattenIndividuals(flat: FlatState): SimulationState["individuals"] {
  const individuals: SimulationState["individuals"] = [];
  for (let index = 0; index < flat.count; index += 1) {
    individuals.push({
      id: flat.ids[index]!,
      deme: flat.demes[index]!,
      genotype: flat.genotypes.slice(index * flat.loci, (index + 1) * flat.loci),
    });
  }
  return individuals;
}

/**
 * Empreinte canonique de la BIOLOGIE, independante du rangement.
 *
 * Une empreinte calculee sur la memoire mesure une disposition, pas un modele : deux
 * implementations qui calculent la meme chose mais rangent autrement echoueraient. Cette
 * empreinte decode l'etat, trie par identifiant, et n'ecrit que ce qui est biologique.
 * Elle permet donc de comparer un moteur a objets et un moteur aplati pendant une
 * migration, ce qui est exactement le moment ou l'on a besoin de la reference.
 */
export function canonicalFingerprint(state: SimulationState): string {
  const rows = state.individuals
    .map((individual) => `${individual.id}:${individual.deme}:${Array.from(individual.genotype).join(",")}`)
    .sort();
  return rows.join("|");
}
