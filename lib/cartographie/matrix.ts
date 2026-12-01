import type { ResolvedDocument } from "@/lib/cartographie/schema";

/**
 * Matrice d'adjacence entre groupes declares.
 *
 * Pourquoi ce mode existe, a cote des tendances : « est-ce que ca circule entre les
 * groupes » se repond en un pourcentage, mais « QUI relie QUI » demande une
 * matrice. C'est la question qu'on se pose devant un reseau de 500 personnes et
 * qu'aucune toile ne montre : deux groupes peuvent avoir beaucoup de liens sans
 * que ces liens aillent l'un vers l'autre.
 *
 * L'unite d'affichage n'est plus le noeud du tout : c'est la CASE. La lecture est
 * exacte (un nombre par case), bornee (G x G pour G groupes, jamais 500 x 500) et
 * accessible sans canvas.
 */
export interface MatrixGroup {
  id: string;
  label: string;
  color: string;
  people: number;
}

export interface GroupMatrix {
  groups: MatrixGroup[];
  /** cells[i][j] = liens entre le groupe i et le groupe j (diagonale = liens internes). */
  cells: number[][];
  /** Plus grande valeur, pour echelonner les intensites. */
  max: number;
  /** Personnes sans groupe declare : elles forment une ligne a part entiere. */
  ungrouped: number;
}

export function buildGroupMatrix(document: ResolvedDocument): GroupMatrix {
  const groups: MatrixGroup[] = [];
  const index = new Map<string, number>();

  for (const person of document.people) {
    const id = person.group ?? "(sans groupe)";
    if (index.has(id)) {
      groups[index.get(id)!]!.people += 1;
      continue;
    }
    const entry = document.legend.entries.find(
      (candidate) => candidate.id === person.group && candidate.scope === "group",
    );
    index.set(id, groups.length);
    groups.push({
      id,
      label: entry?.label ?? id,
      color: entry?.color ?? person.color,
      people: 1,
    });
  }

  const cells = groups.map(() => groups.map(() => 0));
  const groupOf = new Map<string, string | undefined>();
  for (const person of document.people) groupOf.set(person.id, person.group);

  for (const relation of document.relations) {
    const fromIndex = index.get(groupOf.get(relation.from) ?? "(sans groupe)");
    const toIndex = index.get(groupOf.get(relation.to) ?? "(sans groupe)");
    // Une extremite inconnue (identifiant absent du document) n'a pas de case : le
    // resolveur retire deja ces liens, donc ce cas ne cree pas de case inventee.
    if (fromIndex === undefined || toIndex === undefined) continue;
    cells[fromIndex]![toIndex]! += 1;
    if (fromIndex !== toIndex) cells[toIndex]![fromIndex]! += 1;
  }

  const max = cells.reduce((top, row) => Math.max(top, ...row), 0);
  const ungrouped = groups.find((group) => group.id === "(sans groupe)")?.people ?? 0;
  return { groups, cells, max, ungrouped };
}

/** Intensite d'une case, de 0 a 1, pour colorer sans mentir sur les valeurs. */
export function intensity(value: number, max: number): number {
  if (max <= 0) return 0;
  return Math.min(1, value / max);
}
