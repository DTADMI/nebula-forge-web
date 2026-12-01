import type { ResolvedDocument } from "@/lib/cartographie/schema";

/**
 * Ce qu'on peut encore OBSERVER dans un document trop grand pour etre lu noeud par
 * noeud.
 *
 * Pourquoi ce module existe. Une toile de 500 personnes ne se lit pas : aucun nom
 * ne se retrouve, aucune structure ne se percoit. Mais la personne qui ouvre un tel
 * document ne cherche pas des noms, elle cherche des reponses a des questions de
 * forme : ou sont les gens, est-ce que ca circule entre les groupes, qui est
 * central, qui reste isole, quels types de liens dominent.
 *
 * Chaque champ ci-dessous repond a une de ces questions, en une valeur qu'on peut
 * dessiner en barre, en disque ou en mot. Ce n'est pas un mode « degrade » : c'est
 * un autre objectif de lecture, disponible a TOUTE taille, et qui devient le mode
 * par defaut quand le detail n'est plus possible.
 */
export interface TrendGroup {
  id: string;
  label: string;
  color: string;
  /** Personnes du groupe. */
  people: number;
  /** Liens dont les deux extremites sont dans le groupe. */
  internalLinks: number;
  /** Liens qui sortent du groupe. */
  externalLinks: number;
}

export interface TrendKind {
  id: string;
  label: string;
  color: string;
  count: number;
}

export interface Trends {
  people: number;
  relations: number;
  /** Repartition par groupe declare, du plus grand au plus petit. */
  groups: TrendGroup[];
  /** Composition des liens, du plus frequent au moins frequent. */
  kinds: TrendKind[];
  /** Part des liens qui traversent deux groupes (0 a 1). */
  crossingShare: number;
  /** Personne la plus liee, et son nombre de liens. */
  busiest: { id: string; name: string; degree: number } | null;
  /** Personnes sans aucun lien : la question « qui reste hors du reseau ». */
  isolated: number;
}

function labelOf(document: ResolvedDocument, kind: string | undefined): { label: string; color: string } {
  const entry = kind ? document.legend.entries.find((candidate) => candidate.id === kind) : undefined;
  return { label: entry?.label ?? kind ?? "—", color: entry?.color ?? "#94a3b8" };
}

export function buildTrends(document: ResolvedDocument): Trends {
  const groupOf = new Map<string, string | undefined>();
  for (const person of document.people) groupOf.set(person.id, person.group);

  const groups = new Map<string, TrendGroup>();
  for (const person of document.people) {
    const id = person.group ?? "(sans groupe)";
    const entry = document.legend.entries.find(
      (candidate) => candidate.id === person.group && candidate.scope === "group",
    );
    const current =
      groups.get(id) ??
      {
        id,
        label: entry?.label ?? id,
        color: entry?.color ?? person.color,
        people: 0,
        internalLinks: 0,
        externalLinks: 0,
        };
    current.people += 1;
    groups.set(id, current);
  }

  const kinds = new Map<string, TrendKind>();
  const degree = new Map<string, number>();
  let crossing = 0;

  for (const relation of document.relations) {
    const fromGroup = groupOf.get(relation.from);
    const toGroup = groupOf.get(relation.to);
    if (fromGroup && toGroup && fromGroup !== toGroup) crossing += 1;

    for (const id of [relation.from, relation.to]) {
      degree.set(id, (degree.get(id) ?? 0) + 1);
    }

    const id = relation.kind ?? "(sans type)";
    const entry = labelOf(document, relation.kind);
    const current = kinds.get(id) ?? { id, label: entry.label, color: relation.color, count: 0 };
    current.count += 1;
    kinds.set(id, current);

    // Un lien qui traverse deux groupes compte pour LES DEUX : sinon un groupe dont
    // tous les liens partent d'ailleurs paraitrait isole, ce qui est faux.
    if (fromGroup && fromGroup === toGroup) {
      const group = groups.get(fromGroup);
      if (group) group.internalLinks += 1;
    } else {
      for (const groupId of [fromGroup, toGroup]) {
        if (!groupId) continue;
        const group = groups.get(groupId);
        if (group) group.externalLinks += 1;
      }
    }
  }

  let busiest: Trends["busiest"] = null;
  for (const [id, count] of degree) {
    if (!busiest || count > busiest.degree) {
      const person = document.people.find((candidate) => candidate.id === id);
      busiest = { id, name: person?.name ?? id, degree: count };
    }
  }

  const isolated = document.people.filter((person) => !degree.has(person.id)).length;
  const relations = document.relations.length;

  return {
    people: document.people.length,
    relations,
    groups: [...groups.values()].sort((left, right) => right.people - left.people || left.label.localeCompare(right.label)),
    kinds: [...kinds.values()].sort((left, right) => right.count - left.count || left.label.localeCompare(right.label)),
    crossingShare: relations === 0 ? 0 : crossing / relations,
    busiest,
    isolated,
  };
}
