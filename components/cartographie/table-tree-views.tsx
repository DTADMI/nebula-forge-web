"use client";

import { useMemo } from "react";

import { useI18n } from "@/lib/i18n";
import type { Positions } from "@/lib/cartographie/layout";
import type { ResolvedDocument } from "@/lib/cartographie/schema";
import { personDistances } from "@/lib/cartographie/view";

/**
 * Vues sans canvas : tableau et arbre.
 *
 * Le tableau ne produit pas de defilement horizontal : au-dela de trois colonnes
 * utiles, une table se lit en cartes empilees sur petit ecran (NF-RESPONSIVE).
 * Les cartes reprennent exactement les memes donnees que la table, pas une
 * version abregee : deux representations d'un meme fait qui divergent sont pires
 * qu'une seule.
 */
export function TableView({
  document,
  positions,
  selectedId,
}: {
  document: ResolvedDocument;
  /** Positions courantes : sans elles, aucune distance n'existe. */
  positions?: Positions;
  selectedId?: string | null;
}) {
  const { t } = useI18n();
  const distances = useMemo(
    () => (positions ? personDistances(document.people, positions, selectedId ?? null) : null),
    [document.people, positions, selectedId]
  );
  const selectedName = selectedId
    ? document.people.find((person) => person.id === selectedId)?.name ?? selectedId
    : null;
  const names = useMemo(
    () => new Map(document.people.map((person) => [person.id, person])),
    [document.people]
  );

  const distanceBlock =
    distances && distances.length > 0 ? (
      <section className="rounded-xl border border-border bg-card p-3">
        <h3 className="text-sm font-semibold">{t("cartographie.distanceTitle", { name: selectedName ?? "" })}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{t("cartographie.distanceHint")}</p>
        <dl className="mt-2 flex flex-col gap-1 text-sm">
          {distances.map(({ person, distance }) => (
            <div key={person.id} className="flex items-baseline justify-between gap-3 border-b border-border/60 py-1 last:border-b-0">
              <dt className="min-w-0 truncate">{person.name}</dt>
              <dd className="shrink-0 font-mono text-xs text-muted-foreground">
                {t("cartographie.distanceValue", { value: Math.round(distance) })}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    ) : null;

  if (document.relations.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        {distanceBlock}
        <p className="text-sm text-muted-foreground">{t("cartographie.noRelations")}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {distanceBlock}
      <div className="hidden overflow-hidden rounded-xl border border-border sm:block">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-muted/40 text-left">
            <tr>
              <th scope="col" className="px-3 py-2 font-semibold">{t("cartographie.tableFrom")}</th>
              <th scope="col" className="px-3 py-2 font-semibold">{t("cartographie.tableLabel")}</th>
              <th scope="col" className="px-3 py-2 font-semibold">{t("cartographie.tableTo")}</th>
              <th scope="col" className="px-3 py-2 font-semibold">{t("cartographie.tableKind")}</th>
            </tr>
          </thead>
          <tbody>
            {document.relations.map((relation, index) => (
              <tr key={`${relation.from}-${relation.to}-${index}`} className="border-t border-border align-top">
                <td className="px-3 py-2">{names.get(relation.from)?.name ?? relation.from}</td>
                <td className="px-3 py-2 text-muted-foreground">{relation.label ?? "—"}</td>
                <td className="px-3 py-2">{names.get(relation.to)?.name ?? relation.to}</td>
                <td className="px-3 py-2">
                  <span className="inline-flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="inline-block h-1 w-6 rounded-full"
                      style={{ backgroundColor: relation.color }}
                    />
                    <span className="text-muted-foreground">{relation.kind ?? relation.lineStyle}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="flex flex-col gap-2 sm:hidden">
        {document.relations.map((relation, index) => (
          <li key={`${relation.from}-${relation.to}-card-${index}`} className="rounded-xl border border-border bg-card p-3">
            <p className="text-sm font-medium">
              {names.get(relation.from)?.name ?? relation.from} → {names.get(relation.to)?.name ?? relation.to}
            </p>
            <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              <span
                aria-hidden="true"
                className="inline-block h-1 w-6 rounded-full"
                style={{ backgroundColor: relation.color }}
              />
              {relation.label ?? t("cartographie.noLabel")}
              {relation.kind ? ` · ${relation.kind}` : ""}
            </p>
          </li>
        ))}
      </ul>

      <section aria-labelledby="cartographie-people-list">
        <h3 id="cartographie-people-list" className="text-sm font-semibold">
          {t("cartographie.peopleCount", { count: document.people.length })}
        </h3>
        <ul className="mt-2 flex flex-wrap gap-2">
          {document.people.map((person) => (
            <li
              key={person.id}
              className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs"
            >
              <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: person.color }} />
              <span className="font-medium">{person.name}</span>
              {person.subtitle ? <span className="text-muted-foreground">{person.subtitle}</span> : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

interface TreeChild {
  id: string;
  label?: string;
  children: TreeChild[];
}

export function buildTree(document: ResolvedDocument): TreeChild[] {
  const byId = new Map(document.people.map((person) => [person.id, person]));
  const outgoing = new Map<string, Array<{ to: string; label?: string }>>();
  const undirected = new Map<string, string[]>();

  for (const person of document.people) {
    outgoing.set(person.id, []);
    undirected.set(person.id, []);
  }
  for (const relation of document.relations) {
    outgoing.get(relation.from)?.push({ to: relation.to, label: relation.label });
    undirected.get(relation.from)?.push(relation.to);
    undirected.get(relation.to)?.push(relation.from);
  }
  for (const [, list] of undirected) list.sort();

  const visited = new Set<string>();
  const build = (id: string, depth: number): TreeChild | null => {
    if (visited.has(id)) return null;
    if (depth > 12) return null;
    visited.add(id);
    const children: TreeChild[] = [];
    const directed = outgoing.get(id) ?? [];
    const candidates = directed.length > 0 ? directed : (undirected.get(id) ?? []).map((to) => ({ to, label: undefined }));
    for (const candidate of candidates) {
      if (!byId.has(candidate.to)) continue;
      if (visited.has(candidate.to)) continue;
      const child = build(candidate.to, depth + 1);
      if (child) children.push({ ...child, label: candidate.label });
    }
    return { id, children };
  };

  const rootId = document.root ?? document.people[0]?.id;
  if (!rootId) return [];
  const root = build(rootId, 0);
  const roots: TreeChild[] = root ? [root] : [];

  // Les personnes hors de la composante racine restent visibles : un arbre qui
  // perd des noeuds sans le dire ferait croire que le document est plus petit.
  for (const person of document.people) {
    if (visited.has(person.id)) continue;
    const extra = build(person.id, 0);
    if (extra) roots.push(extra);
  }
  return roots;
}

function TreeBranch({ node, document, depth }: { node: TreeChild; document: ResolvedDocument; depth: number }) {
  const person = document.people.find((candidate) => candidate.id === node.id);
  if (!person) return null;
  return (
    <li className="relative pl-4 before:absolute before:left-0 before:top-3 before:h-px before:w-3 before:bg-border">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: person.color }} />
        <span className="text-sm font-medium">{person.name}</span>
        {node.label ? <span className="text-xs text-muted-foreground">({node.label})</span> : null}
        {person.subtitle ? <span className="text-xs text-muted-foreground">{person.subtitle}</span> : null}
      </div>
      {node.children.length > 0 && depth < 12 ? (
        <ul className="mt-1 flex flex-col gap-1 border-l border-border pl-1">
          {node.children.map((child, index) => (
            <TreeBranch key={`${child.id}-${index}`} node={child} document={document} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function TreeView({ document }: { document: ResolvedDocument }) {
  const trees = useMemo(() => buildTree(document), [document]);
  if (trees.length === 0) {
    return <p className="text-sm text-muted-foreground">—</p>;
  }
  return (
    <ul className="flex flex-col gap-3">
      {trees.map((tree, index) => (
        <TreeBranch key={`${tree.id}-${index}`} node={tree} document={document} depth={0} />
      ))}
    </ul>
  );
}
