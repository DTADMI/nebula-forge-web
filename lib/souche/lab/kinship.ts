/**
 * Parente exacte a partir d'un pedigree, sans toucher au moteur.
 *
 * POURQUOI LE PEDIGREE ET PAS LA SIMILARITE GENOMIQUE
 * Deux individus peuvent partager beaucoup de loci par convergence, et deux freres peuvent
 * differer sur la moitie de leur genome. La similarite genomique est une approximation qui
 * marche pour un demi-frere moyen et se trompe sur un cas precis. Le pedigree, lui, dit
 * exactement d'ou vient chacun, et c'est ce qui rend la selection de parente testable.
 *
 * FORMULE (Wright, sans consanguinite des ancetres)
 * r = somme, sur les ancetres communs A, de (1/2)^(n1 + n2), ou n1 et n2 sont les
 * distances de A a chacun des deux individus. Freres pleins : deux ancetres communs a
 * distance 1 et 1, donc 2 x (1/2)^2 = 0,5. Parent et enfant : un ancetre commun a
 * distance 1 et 0, donc 0,5. Cousins germains : deux ancetres a distance 2 et 2, donc
 * 2 x (1/2)^4 = 0,125.
 *
 * La consanguinite des ancetres est ignoree : elle serait traçable avec le meme pedigree,
 * mais elle complique le calcul et ne change rien aux cas d'usage actuels. C'est ecrit, donc
 * ce n'est pas une surprise.
 */
export type Pedigree = Map<number, { parents: number[] }>;

/** Distance minimale de chaque ancetre (soi-meme inclus, a 0). Bornee pour éviter les boucles. */
export function ancestorsOf(pedigree: Pedigree, id: number, maxDepth = 12): Map<number, number> {
  const distances = new Map<number, number>();
  let frontier: Array<{ id: number; depth: number }> = [{ id, depth: 0 }];
  while (frontier.length > 0) {
    const next: Array<{ id: number; depth: number }> = [];
    for (const entry of frontier) {
      const known = distances.get(entry.id);
      if (known !== undefined && known <= entry.depth) continue;
      distances.set(entry.id, entry.depth);
      if (entry.depth >= maxDepth) continue;
      for (const parent of pedigree.get(entry.id)?.parents ?? []) {
        next.push({ id: parent, depth: entry.depth + 1 });
      }
    }
    frontier = next;
  }
  return distances;
}

/**
 * Coefficient de parente entre deux individus (0 a 1), par comptage de CHEMINS.
 *
 * La premiere version de cette fonction additionnait (1/2)^(n1+n2) sur tous les ancetres
 * communs, et elle donnait 0,625 entre un parent et son enfant : elle comptait le
 * grand-pere comme un ancetre commun supplementaire, alors que le chemin passe deja par le
 * parent. Un coefficient de parente ne s'additionne pas par ancetre, il se compte par
 * CHEMIN simple : chaque chaine d'ascendance qui relie les deux individus sans repasser par
 * un meme noeud vaut (1/2)^(longueur). C'est ce que fait ce parcours.
 */
export function relatedness(pedigree: Pedigree, a: number, b: number, maxDepth = 12): number {
  if (a === b) return 1;
  const adjacency = new Map<number, number[]>();
  const link = (from: number, to: number) => {
    const list = adjacency.get(from) ?? [];
    list.push(to);
    adjacency.set(from, list);
  };
  for (const [id, entry] of pedigree) {
    for (const parent of entry.parents) {
      link(id, parent);
      link(parent, id);
    }
  }

  let total = 0;
  const visited = new Set<number>([a]);
  const walk = (current: number, depth: number): void => {
    if (depth > maxDepth) return;
    for (const next of adjacency.get(current) ?? []) {
      if (visited.has(next)) continue;
      if (next === b) {
        total += Math.pow(0.5, depth + 1);
        continue;
      }
      visited.add(next);
      walk(next, depth + 1);
      visited.delete(next);
    }
  };
  walk(a, 0);
  return Math.min(1, total);
}

/** Le plus proche parent present, et son coefficient : utile pour « qui reconnaitre ». */
export function closestKin(pedigree: Pedigree, id: number, candidates: readonly number[]): { id: number; r: number } | null {
  let best: { id: number; r: number } | null = null;
  for (const candidate of candidates) {
    if (candidate === id) continue;
    const r = relatedness(pedigree, id, candidate);
    if (r > 0 && (best === null || r > best.r)) best = { id: candidate, r };
  }
  return best;
}
