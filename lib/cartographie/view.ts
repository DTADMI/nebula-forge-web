import { nodeRadiusFor, project, type Positions, type Rotation } from "./layout";
import { PEOPLE_AGGREGATE } from "./limits";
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
  /** Groupe isole (accordéon) : vide = tous les groupes. */
  group: string;
  /** Personnes masquees explicitement par la personne qui regarde. */
  hiddenPeople: string[];
  /** Types de lien decoches dans le panneau de filtres. */
  hiddenKinds: string[];
}

export const EMPTY_FILTERS: MapFilters = { query: "", group: "", hiddenPeople: [], hiddenKinds: [] };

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
    (person) =>
      !hiddenPeople.has(person.id) &&
      (!filters.group || person.group === filters.group) &&
      matchesQuery(person, query)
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
/**
 * Personnes triees par distance a une origine, pour la lecture sans canvas.
 *
 * Le tri est deterministe : distance, puis nom, puis identifiant. Sans le
 * second critere, deux personnes equidistantes changeraient d'ordre d'un rendu a
 * l'autre, et une capture d'ecran ne prouverait rien.
 */
export function personDistances(
  people: ResolvedPerson[],
  positions: Positions,
  originId: string | null
): Array<{ person: ResolvedPerson; distance: number }> | null {
  if (!originId) return null;
  const origin = positions[originId];
  if (!origin) return null;
  return people
    .filter((person) => person.id !== originId && positions[person.id])
    .map((person) => {
      const point = positions[person.id]!;
      const distance = Math.hypot(point.x - origin.x, point.y - origin.y, point.z - origin.z);
      return { person, distance };
    })
    .sort(
      (left, right) =>
        left.distance - right.distance ||
        left.person.name.localeCompare(right.person.name) ||
        left.person.id.localeCompare(right.person.id)
    );
}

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

/**
 * Compression des liens paralleles.
 *
 * Deux personnes reliees trois fois produisaient trois traits superposes : le
 * lecteur en voyait un, et croyait donc a un seul lien. Ici un seul trait est
 * dessine, porte le nombre, et la direction devient double quand les deux sens
 * existent. Le TABLEAU continue de lister chaque lien : la compression est un
 * choix de dessin, pas une perte de donnee.
 */
export function mergeParallelRelations(relations: ResolvedRelation[]): ResolvedRelation[] {
  const merged = new Map<string, ResolvedRelation>();
  for (const relation of relations) {
    const key =
      relation.from < relation.to ? `${relation.from}|${relation.to}` : `${relation.to}|${relation.from}`;
    const existing = merged.get(key);
    if (!existing) {
      merged.set(key, { ...relation, parallel: 1 });
      continue;
    }
    existing.parallel = (existing.parallel ?? 1) + 1;
    if (relation.from !== existing.from) existing.direction = "both";
    if (relation.label !== existing.label) existing.label = undefined;
  }
  return [...merged.values()];
}

/**
 * Regroupement par groupe (compaction) : un noeud par groupe, avec le nombre de
 * personnes et de liens internes.
 *
 * POURQUOI CETTE STRATEGIE PLUTOT QUE PLUS DE ZOOM
 * Au-dela d'une soixantaine de noeuds, une toile ne se lit plus : les noms se
 * chevauchent et la structure devient un nuage. Regrouper ne cache rien - le
 * nombre de personnes et de liens internes est ecrit sur le noeud - et rend la
 * structure lisible en un coup d'oeil. Le detail revient par l'accordéon (isoler
 * un groupe), pas par un zoom supplementaire.
 */
export function aggregateByGroup(document: ResolvedDocument): ResolvedDocument {
  const legendOf = (groupId: string) =>
    document.legend.entries.find((entry) => entry.id === groupId && entry.scope === "group");

  const counts = new Map<string, { people: number; internal: number }>();
  const groupIdOf = new Map<string, string>();
  for (const person of document.people) {
    if (!person.group) continue;
    const id = `group:${person.group}`;
    groupIdOf.set(person.id, id);
    const current = counts.get(id) ?? { people: 0, internal: 0 };
    current.people += 1;
    counts.set(id, current);
  }
  for (const relation of document.relations) {
    const from = groupIdOf.get(relation.from);
    const to = groupIdOf.get(relation.to);
    if (from && from === to) {
      const current = counts.get(from);
      if (current) current.internal += 1;
    }
  }

  const people: ResolvedPerson[] = [];
  for (const [id, count] of counts) {
    const groupId = id.slice("group:".length);
    const entry = legendOf(groupId);
    people.push({
      id,
      // Le nombre est dans le NOM, pas seulement dans le sous-titre : au zoom
      // d'ajustement d'un document regroupe, les sous-titres sont masques et le
      // noeud ne dirait plus combien de personnes il represente.
      name: `${entry?.label ?? groupId} (${count.people})`,
      subtitle: `${count.people} personnes, ${count.internal} liens internes`,
      group: groupId,
      color: entry?.color ?? "#64748b",
      shape: entry?.shape ?? "circle",
      labelStyle: { family: "system-ui, sans-serif", size: 14, weight: "bold", italic: false, color: "#111827" },
    });
  }
  for (const person of document.people) {
    if (!person.group) people.push(person);
  }

  const relations: ResolvedRelation[] = [];
  for (const relation of document.relations) {
    const from = groupIdOf.get(relation.from) ?? relation.from;
    const to = groupIdOf.get(relation.to) ?? relation.to;
    if (from === to) continue; // lien interne : compte sur le noeud, pas dessine
    relations.push({ ...relation, from, to });
  }

  return {
    title: document.title,
    subtitle: document.subtitle,
    root: document.root ? groupIdOf.get(document.root) : undefined,
    people,
    relations: mergeParallelRelations(relations),
    legend: document.legend,
  };
}

/** Vrai quand le document merite de proposer le regroupement. */
export function shouldSuggestAggregation(peopleCount: number): boolean {
  return peopleCount > PEOPLE_AGGREGATE;
}
