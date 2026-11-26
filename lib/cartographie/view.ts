import { nodeRadiusFor, project, type Positions, type Rotation } from "./layout";
import type { ResolvedDocument, ResolvedPerson, ResolvedRelation } from "./schema";

/**
 * Etat de lecture d'une carte : filtres, statistiques, test de survol.
 *
 * POURQUOI CE MODULE EST SEPARE DU RENDU
 * Filtrer, compter et savoir ce qui se trouve sous le curseur sont des questions de
 * DONNEES, pas de dessin. Les isoler ici les rend testables sans toile, et surtout
 * cela empeche la derive la plus courante de ce genre de surface : une regle appliquee
 * par le canvas mais oubliee par le tableau, ou l'inverse. Les trois sorties (toile,
 * tableau, arbre) lisent donc le meme resultat filtre.
 */

export interface MapFilters {
  /** Recherche libre : nom, sous-titre, groupe, identifiant, notes. */
  query: string;
  /** Personnes masquees explicitement par la personne qui regarde. */
  hiddenPeople: string[];
  /** Types de lien decoches dans le panneau de filtres. */
  hiddenKinds: string[];
}

export const EMPTY_FILTERS: MapFilters = { query: "", hiddenPeople: [], hiddenKinds: [] };

export interface FilteredMap {
  people: ResolvedPerson[];
  relations: ResolvedRelation[];
  /** Vrai quand la recherche a effectivement retire des personnes. */
  queryActive: boolean;
  matchedCount: number;
}

/** Compare sans accents ni casse : « Elise » doit trouver « élise ». */
export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function matchesQuery(person: ResolvedPerson, query: string): boolean {
  if (!query) return true;
  const haystack = normalize(
    [person.name, person.subtitle ?? "", person.group ?? "", person.id, person.notes ?? ""].join(" ")
  );
  return haystack.includes(query);
}

export function filterMap(document: ResolvedDocument, filters: MapFilters): FilteredMap {
  const query = normalize(filters.query);
  const hiddenPeople = new Set(filters.hiddenPeople);
  const hiddenKinds = new Set(filters.hiddenKinds);

  const people = document.people.filter(
    (person) => !hiddenPeople.has(person.id) && matchesQuery(person, query)
  );
  const allowed = new Set(people.map((person) => person.id));

  const relations = document.relations.filter(
    (relation) =>
      allowed.has(relation.from) && allowed.has(relation.to) && !hiddenKinds.has(relation.kind ?? "")
  );

  return {
    people,
    relations,
    queryActive: query.length > 0,
    matchedCount: people.length,
  };
}

export interface MapStats {
  totalPeople: number;
  visiblePeople: number;
  hiddenPeople: number;
  totalRelations: number;
  visibleRelations: number;
  hiddenRelations: number;
  zoomPercent: number;
  /** Vrai quand le plafond d'affichage a retire des personnes. */
  truncated: boolean;
}

/**
 * Le plafond d'affichage n'est PAS une coupe silencieuse : l'ordre est deterministe
 * (degre decroissant, puis nom, puis identifiant) et le nombre retire est annonce.
 * Velvet Galaxy coupait a `maxNodes` sans le dire ; ici la personne voit ce qui manque.
 */
export function limitMap(
  filtered: FilteredMap,
  limit: number
): { people: ResolvedPerson[]; relations: ResolvedRelation[]; truncated: boolean } {
  if (limit <= 0 || filtered.people.length <= limit) {
    return { people: filtered.people, relations: filtered.relations, truncated: false };
  }

  const degree = new Map<string, number>();
  for (const person of filtered.people) degree.set(person.id, 0);
  for (const relation of filtered.relations) {
    degree.set(relation.from, (degree.get(relation.from) ?? 0) + 1);
    degree.set(relation.to, (degree.get(relation.to) ?? 0) + 1);
  }

  const kept = [...filtered.people]
    .sort((left, right) => {
      const byDegree = (degree.get(right.id) ?? 0) - (degree.get(left.id) ?? 0);
      if (byDegree !== 0) return byDegree;
      const byName = left.name.localeCompare(right.name);
      if (byName !== 0) return byName;
      return left.id.localeCompare(right.id);
    })
    .slice(0, limit);

  const allowed = new Set(kept.map((person) => person.id));
  return {
    people: kept,
    relations: filtered.relations.filter(
      (relation) => allowed.has(relation.from) && allowed.has(relation.to)
    ),
    truncated: true,
  };
}

export function computeStats(
  document: ResolvedDocument,
  filtered: FilteredMap,
  zoom: number,
  truncated = false
): MapStats {
  return {
    totalPeople: document.people.length,
    visiblePeople: filtered.people.length,
    hiddenPeople: document.people.length - filtered.people.length,
    totalRelations: document.relations.length,
    visibleRelations: filtered.relations.length,
    hiddenRelations: document.relations.length - filtered.relations.length,
    zoomPercent: Math.round(zoom * 100),
    truncated,
  };
}

export interface HitTestInput {
  /** Candidats affiches (deja filtres et plafonnes). */
  people: ResolvedPerson[];
  positions: Positions;
  rotation: Rotation;
  zoom: number;
  width: number;
  height: number;
  offset: { x: number; y: number };
  point: { x: number; y: number };
  nodeSize: number;
}

export interface ProjectedPoint {
  id: string;
  x: number;
  y: number;
  radius: number;
}

/** Positions ecran des noeuds, dans l'ordre de dessin. Utile au survol et aux tests. */
export function projectedPeople(input: HitTestInput): ProjectedPoint[] {
  const points: ProjectedPoint[] = [];
  for (const person of input.people) {
    const position = input.positions[person.id];
    if (!position) continue;
    const projected = project(position, input.rotation, input.zoom, input.width, input.height);
    points.push({
      id: person.id,
      x: projected.x + input.offset.x,
      y: projected.y + input.offset.y,
      // Meme formule que le dessin : la zone cliquable est exactement la tache vue.
      radius: nodeRadiusFor(projected.scale, input.nodeSize),
    });
  }
  return points;
}

/** Le noeud le plus proche sous le curseur, dans la limite de son rayon. */
export function hitTestPerson(input: HitTestInput): string | null {
  let best: { id: string; distance: number } | null = null;
  for (const point of projectedPeople(input)) {
    const distance = Math.hypot(point.x - input.point.x, point.y - input.point.y);
    if (distance > point.radius + 2) continue;
    if (!best || distance < best.distance) best = { id: point.id, distance };
  }
  return best?.id ?? null;
}

function distanceToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** Le lien sous le curseur, si aucun noeud n'est vise (les noeuds ont priorite). */
export function hitTestRelation(
  input: HitTestInput,
  relations: ResolvedRelation[],
  tolerance = 6
): ResolvedRelation | null {
  if (hitTestPerson(input)) return null;
  const points = new Map(projectedPeople(input).map((point) => [point.id, point]));
  let best: { relation: ResolvedRelation; distance: number } | null = null;

  for (const relation of relations) {
    const from = points.get(relation.from);
    const to = points.get(relation.to);
    if (!from || !to) continue;
    const distance = distanceToSegment(input.point.x, input.point.y, from.x, from.y, to.x, to.y);
    if (distance > tolerance + 3) continue;
    if (!best || distance < best.distance) best = { relation, distance };
  }
  return best?.relation ?? null;
}

/** La personne selectionnee et ses voisines : sert a mettre en evidence sans noter. */
export function neighbourhood(document: ResolvedDocument, personId: string | null): Set<string> {
  const ids = new Set<string>();
  if (!personId) return ids;
  ids.add(personId);
  for (const relation of document.relations) {
    if (relation.from === personId) ids.add(relation.to);
    if (relation.to === personId) ids.add(relation.from);
  }
  return ids;
}

export interface KindOption {
  id: string;
  label: string;
  color: string;
  lineStyle: string;
  count: number;
}

/** Types de lien reellement presents, avec leur nombre d'occurrences. */
export function kindOptions(document: ResolvedDocument): KindOption[] {
  const options = new Map<string, KindOption>();
  for (const relation of document.relations) {
    const id = relation.kind ?? "";
    if (!id) continue;
    const existing = options.get(id);
    if (existing) {
      existing.count += 1;
      continue;
    }
    const legend = document.legend.entries.find((entry) => entry.id === id);
    options.set(id, {
      id,
      label: legend?.label ?? id,
      color: legend?.color ?? relation.color,
      lineStyle: legend?.lineStyle ?? relation.lineStyle,
      count: 1,
    });
  }
  return [...options.values()].sort((left, right) => left.label.localeCompare(right.label));
}

/** Groupes reellement presents, avec leur couleur : sert au filtre par groupe. */
export function groupOptions(document: ResolvedDocument): Array<{ id: string; label: string; color: string; count: number }> {
  const options = new Map<string, { id: string; label: string; color: string; count: number }>();
  for (const person of document.people) {
    if (!person.group) continue;
    const existing = options.get(person.group);
    if (existing) {
      existing.count += 1;
      continue;
    }
    const legend = document.legend.entries.find((entry) => entry.id === person.group);
    options.set(person.group, {
      id: person.group,
      label: legend?.label ?? person.group,
      color: person.color,
      count: 1,
    });
  }
  return [...options.values()].sort((left, right) => left.label.localeCompare(right.label));
}
