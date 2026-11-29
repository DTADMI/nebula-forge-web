"use client";

import { useCallback, useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";

import { useI18n } from "@/lib/i18n";
import { PEOPLE_HARD, RELATIONS_HARD } from "@/lib/cartographie/limits";
import {
  DIRECTIONS,
  LINE_STYLES,
  NODE_SHAPES,
  PALETTE,
  type CartographieDocumentInput,
  type LegendEntryDraft,
  type PersonDraft,
  type RelationDraft,
} from "@/lib/cartographie/schema";

/**
 * Edition structuree du document.
 *
 * L'editeur modifie le document BRUT (celui qui porte encore les champs
 * facultatifs) ; la resolution en `ResolvedDocument` se fait en amont, une seule
 * fois. Corriger directement l'objet resolu ferait perdre la distinction entre
 * « valeur choisie » et « valeur par defaut » : on ne pourrait plus revenir a la
 * couleur du groupe en effacant la couleur de la personne.
 */
export interface EditorPanelsProps {
  draft: CartographieDocumentInput;
  onChange: (next: CartographieDocumentInput) => void;
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs" title={hint}>
      <span className="font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

export function EditorPanels({ draft, onChange }: EditorPanelsProps) {
  const { t } = useI18n();
  const people = draft.people;
  const relations = useMemo(() => draft.relations ?? [], [draft.relations]);
  const legendEntries = useMemo(() => draft.legend?.entries ?? [], [draft.legend]);
  const kinds = useMemo(() => {
    const counts = new Map<string, number>();
    for (const relation of relations) {
      const id = relation.kind?.trim();
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([id, count]) => ({
        id,
        count,
        entry: legendEntries.find((entry) => entry.id === id && entry.scope !== "group"),
      }))
      .sort((left, right) => left.id.localeCompare(right.id));
  }, [relations, legendEntries]);

  const patchPerson = useCallback(
    (index: number, patch: Partial<PersonDraft>) => {
      const next = people.map((person, position) => (position === index ? { ...person, ...patch } : person));
      onChange({ ...draft, people: next });
    },
    [draft, onChange, people]
  );

  const patchRelation = useCallback(
    (index: number, patch: Partial<RelationDraft>) => {
      const next = relations.map((relation, position) =>
        position === index ? { ...relation, ...patch } : relation
      );
      onChange({ ...draft, relations: next });
    },
    [draft, onChange, relations]
  );

  const patchLegend = useCallback(
    (index: number, patch: Partial<LegendEntryDraft>) => {
      const next = legendEntries.map((entry, position) =>
        position === index ? { ...entry, ...patch } : entry
      );
      onChange({ ...draft, legend: { title: draft.legend?.title, entries: next } });
    },
    [draft, legendEntries, onChange]
  );

  const nextPersonId = `p${people.length + 1}`;

  const patchKind = useCallback(
    (id: string, patch: Partial<LegendEntryDraft>) => {
      const index = legendEntries.findIndex((entry) => entry.id === id);
      if (index >= 0) {
        patchLegend(index, patch);
        return;
      }
      onChange({
        ...draft,
        legend: {
          title: draft.legend?.title,
          entries: [
            ...legendEntries,
            { id, label: id, color: "#6b7280", lineStyle: "solid", shape: "circle", scope: "relation", ...patch },
          ],
        },
      });
    },
    [draft, legendEntries, onChange, patchLegend]
  );

  const addKind = useCallback(() => {
    const id = `type-${legendEntries.length + 1}`;
    onChange({
      ...draft,
      legend: {
        title: draft.legend?.title,
        entries: [
          ...legendEntries,
          {
            id,
            label: t("cartographie.newKind"),
            color: PALETTE[legendEntries.length % PALETTE.length] ?? "#6b7280",
            lineStyle: "solid",
            shape: "circle",
            scope: "relation",
          },
        ],
      },
    });
  }, [draft, legendEntries, onChange, t]);

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="cartographie-document-editor">
        <h3 id="cartographie-document-editor" className="text-base font-semibold">
          {t("cartographie.documentTitle")}
        </h3>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <Field label={t("cartographie.documentTitle")} hint={t("cartographie.documentTitleHint")}>
            <input
              className={inputClass}
              value={draft.title ?? ""}
              onChange={(event) => onChange({ ...draft, title: event.target.value })}
            />
          </Field>
          <Field label={t("cartographie.documentSubtitle")} hint={t("cartographie.documentTitleHint")}>
            <input
              className={inputClass}
              value={draft.subtitle ?? ""}
              onChange={(event) => onChange({ ...draft, subtitle: event.target.value })}
            />
          </Field>
        </div>
      </section>

      <section aria-labelledby="cartographie-kinds-editor">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="cartographie-kinds-editor" className="text-base font-semibold">
            {t("cartographie.kindsTitle")} ({kinds.length})
          </h3>
          <button
            type="button"
            onClick={addKind}
            title={t("cartographie.kindsHint")}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {t("cartographie.addKind")}
          </button>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{t("cartographie.kindsHint")}</p>
        <ul className="mt-3 flex flex-col gap-2">
          {kinds.map(({ id, count, entry }) => (
            <li key={id} className="rounded-xl border border-border bg-card p-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-mono text-xs text-muted-foreground">{id}</span>
                <span className="text-xs text-muted-foreground">{t("cartographie.kindUsage", { count: String(count) })}</span>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                <Field label={t("cartographie.fieldLabel")} hint={t("cartographie.hintLegendLabel")}>
                  <input
                    className={inputClass}
                    value={entry?.label ?? id}
                    onChange={(event) => patchKind(id, { label: event.target.value })}
                  />
                </Field>
                <Field label={t("cartographie.fieldColor")} hint={t("cartographie.hintLegendColor")}>
                  <input
                    type="color"
                    className="h-9 w-full rounded-md border border-border bg-background"
                    value={entry?.color ?? "#6b7280"}
                    onChange={(event) => patchKind(id, { color: event.target.value })}
                  />
                </Field>
                <Field label={t("cartographie.fieldLineStyle")} hint={t("cartographie.hintLegendLineStyle")}>
                  <select
                    className={inputClass}
                    value={entry?.lineStyle ?? "solid"}
                    onChange={(event) =>
                      patchKind(id, { lineStyle: event.target.value as LegendEntryDraft["lineStyle"] })
                    }
                  >
                    {LINE_STYLES.map((style) => (
                      <option key={style} value={style}>
                        {t(`cartographie.line.${style}`)}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              {entry ? null : <p className="mt-2 text-xs text-muted-foreground">{t("cartographie.kindMissing")}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="cartographie-people-editor">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="cartographie-people-editor" className="text-base font-semibold">
            {t("cartographie.peopleTitle")} ({people.length})
          </h3>
          <button
            type="button"
            disabled={people.length >= PEOPLE_HARD}
            onClick={() =>
              onChange({
                ...draft,
                people: [...people, { id: nextPersonId, name: t("cartographie.newPerson") }],
              })
            }
            title={
              people.length >= PEOPLE_HARD
                ? t("cartographie.personLimit", { limit: PEOPLE_HARD })
                : t("cartographie.addPersonHint")
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {t("cartographie.addPerson")}
          </button>
        </div>

        <ul className="mt-3 flex flex-col gap-2">
          {people.map((person, index) => (
            <li key={`${person.id}-${index}`} className="rounded-xl border border-border bg-card">
              <details className="group">
                <summary className="flex cursor-pointer flex-wrap items-center gap-2 px-3 py-2 text-sm">
                  <span
                    aria-hidden="true"
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ backgroundColor: person.color ?? "#94a3b8" }}
                  />
                  <span className="font-medium">{person.name || person.id}</span>
                  <span className="text-xs text-muted-foreground">{person.id}</span>
                </summary>
                <div className="grid gap-2 border-t border-border p-3 sm:grid-cols-2">
                  <Field label={t("cartographie.fieldId")} hint={t("cartographie.hintId")}>
                    <input
                      className={inputClass}
                      value={person.id}
                      onChange={(event) => patchPerson(index, { id: event.target.value })}
                    />
                  </Field>
                  <Field label={t("cartographie.fieldName")} hint={t("cartographie.hintName")}>
                    <input
                      className={inputClass}
                      value={person.name}
                      onChange={(event) => patchPerson(index, { name: event.target.value })}
                    />
                  </Field>
                  <Field label={t("cartographie.fieldSubtitle")} hint={t("cartographie.hintSubtitle")}>
                    <input
                      className={inputClass}
                      value={person.subtitle ?? ""}
                      onChange={(event) => patchPerson(index, { subtitle: event.target.value || undefined })}
                    />
                  </Field>
                  <Field label={t("cartographie.fieldGroup")} hint={t("cartographie.hintGroup")}>
                    <input
                      className={inputClass}
                      value={person.group ?? ""}
                      onChange={(event) => patchPerson(index, { group: event.target.value || undefined })}
                    />
                  </Field>
                  <Field label={t("cartographie.fieldColor")} hint={t("cartographie.hintColor")}>
                    <input
                      type="color"
                      className="h-9 w-full rounded-md border border-border bg-background"
                      value={person.color ?? "#2563eb"}
                      onChange={(event) => patchPerson(index, { color: event.target.value })}
                    />
                  </Field>
                  <Field label={t("cartographie.fieldShape")} hint={t("cartographie.hintShape")}>
                    <select
                      className={inputClass}
                      value={person.shape ?? "circle"}
                      onChange={(event) =>
                        patchPerson(index, { shape: event.target.value as PersonDraft["shape"] })
                      }
                    >
                      {NODE_SHAPES.map((shape) => (
                        <option key={shape} value={shape}>
                          {t(`cartographie.shape.${shape}`)}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t("cartographie.fieldNotes")} hint={t("cartographie.hintNotes")}>
                    <textarea
                      className={`${inputClass} min-h-[60px]`}
                      value={person.notes ?? ""}
                      onChange={(event) => patchPerson(index, { notes: event.target.value || undefined })}
                    />
                  </Field>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => onChange({ ...draft, people: people.filter((_, position) => position !== index) })}
                      title={t("cartographie.deletePersonHint")}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("cartographie.delete")}
                    </button>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="cartographie-relations-editor">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="cartographie-relations-editor" className="text-base font-semibold">
            {t("cartographie.relationsTitle")} ({relations.length})
          </h3>
          <button
            type="button"
            disabled={people.length < 2 || relations.length >= RELATIONS_HARD}
            onClick={() =>
              onChange({
                ...draft,
                relations: [
                  ...relations,
                  { from: people[0]?.id ?? "", to: people[1]?.id ?? "", direction: "forward" },
                ],
              })
            }
            title={
              people.length < 2
                ? t("cartographie.needTwoPeople")
                : relations.length >= RELATIONS_HARD
                  ? t("cartographie.relationLimit", { limit: RELATIONS_HARD })
                  : t("cartographie.addRelationHint")
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {t("cartographie.addRelation")}
          </button>
        </div>

        <ul className="mt-3 flex flex-col gap-2">
          {relations.map((relation, index) => (
            <li key={`${relation.from}-${relation.to}-${index}`} className="rounded-xl border border-border bg-card">
              <details>
                <summary className="flex cursor-pointer flex-wrap items-center gap-2 px-3 py-2 text-sm">
                  <span className="font-medium">
                    {relation.from} → {relation.to}
                  </span>
                  <span className="text-xs text-muted-foreground">{relation.label ?? relation.kind ?? ""}</span>
                </summary>
                <div className="grid gap-2 border-t border-border p-3 sm:grid-cols-2">
                  <Field label={t("cartographie.fieldFrom")} hint={t("cartographie.hintFrom")}>
                    <select
                      className={inputClass}
                      value={relation.from}
                      onChange={(event) => patchRelation(index, { from: event.target.value })}
                    >
                      {people.map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.name || person.id}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t("cartographie.fieldTo")} hint={t("cartographie.hintTo")}>
                    <select
                      className={inputClass}
                      value={relation.to}
                      onChange={(event) => patchRelation(index, { to: event.target.value })}
                    >
                      {people.map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.name || person.id}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t("cartographie.fieldLabel")} hint={t("cartographie.hintLabel")}>
                    <input
                      className={inputClass}
                      value={relation.label ?? ""}
                      onChange={(event) => patchRelation(index, { label: event.target.value || undefined })}
                    />
                  </Field>
                  <Field label={t("cartographie.fieldKind")} hint={t("cartographie.hintKind")}>
                    <input
                      className={inputClass}
                      list="cartographie-legend-ids"
                      value={relation.kind ?? ""}
                      onChange={(event) => patchRelation(index, { kind: event.target.value || undefined })}
                    />
                  </Field>
                  <Field label={t("cartographie.fieldColor")} hint={t("cartographie.hintColor")}>
                    <input
                      type="color"
                      className="h-9 w-full rounded-md border border-border bg-background"
                      value={relation.color ?? "#6b7280"}
                      onChange={(event) => patchRelation(index, { color: event.target.value })}
                    />
                  </Field>
                  <Field label={t("cartographie.fieldLineStyle")} hint={t("cartographie.hintLineStyle")}>
                    <select
                      className={inputClass}
                      value={relation.lineStyle ?? "solid"}
                      onChange={(event) =>
                        patchRelation(index, { lineStyle: event.target.value as RelationDraft["lineStyle"] })
                      }
                    >
                      {LINE_STYLES.map((style) => (
                        <option key={style} value={style}>
                          {t(`cartographie.line.${style}`)}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t("cartographie.fieldDirection")} hint={t("cartographie.hintDirection")}>
                    <select
                      className={inputClass}
                      value={relation.direction ?? "forward"}
                      onChange={(event) =>
                        patchRelation(index, { direction: event.target.value as RelationDraft["direction"] })
                      }
                    >
                      {DIRECTIONS.map((direction) => (
                        <option key={direction} value={direction}>
                          {t(`cartographie.direction.${direction}`)}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t("cartographie.fieldWeight")} hint={t("cartographie.hintWeight")}>
                    <input
                      type="number"
                      min={0.1}
                      max={10}
                      step={0.1}
                      className={inputClass}
                      value={relation.weight ?? 1}
                      onChange={(event) => patchRelation(index, { weight: Number(event.target.value) })}
                    />
                  </Field>
                  <div className="flex items-end sm:col-span-2">
                    <button
                      type="button"
                      onClick={() =>
                        onChange({ ...draft, relations: relations.filter((_, position) => position !== index) })
                      }
                      title={t("cartographie.deleteRelationHint")}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("cartographie.delete")}
                    </button>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="cartographie-legend-editor">
        <h3 id="cartographie-legend-editor" className="text-base font-semibold">
          {t("cartographie.legendTitle")} ({legendEntries.length})
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">{t("cartographie.legendHint")}</p>
        <ul className="mt-3 flex flex-col gap-2">
          {legendEntries.map((entry, index) => (
            <li key={`${entry.id}-${index}`} className="grid gap-2 rounded-xl border border-border bg-card p-3 sm:grid-cols-2">
              <Field label={t("cartographie.fieldId")} hint={t("cartographie.hintLegendId")}>
                <input
                  className={inputClass}
                  value={entry.id}
                  onChange={(event) => patchLegend(index, { id: event.target.value })}
                />
              </Field>
              <Field label={t("cartographie.fieldLabel")} hint={t("cartographie.hintLegendLabel")}>
                <input
                  className={inputClass}
                  value={entry.label}
                  onChange={(event) => patchLegend(index, { label: event.target.value })}
                />
              </Field>
              <Field label={t("cartographie.fieldColor")} hint={t("cartographie.hintColor")}>
                <input
                  type="color"
                  className="h-9 w-full rounded-md border border-border bg-background"
                  value={entry.color ?? "#2563eb"}
                  onChange={(event) => patchLegend(index, { color: event.target.value })}
                />
              </Field>
              <Field label={t("cartographie.fieldLineStyle")} hint={t("cartographie.hintLineStyle")}>
                <select
                  className={inputClass}
                  value={entry.lineStyle ?? "solid"}
                  onChange={(event) =>
                    patchLegend(index, { lineStyle: event.target.value as LegendEntryDraft["lineStyle"] })
                  }
                >
                  {LINE_STYLES.map((style) => (
                    <option key={style} value={style}>
                      {t(`cartographie.line.${style}`)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("cartographie.fieldShape")} hint={t("cartographie.hintShape")}>
                <select
                  className={inputClass}
                  value={entry.shape ?? "circle"}
                  onChange={(event) =>
                    patchLegend(index, { shape: event.target.value as LegendEntryDraft["shape"] })
                  }
                >
                  {NODE_SHAPES.map((shape) => (
                    <option key={shape} value={shape}>
                      {t(`cartographie.shape.${shape}`)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("cartographie.fieldScope")} hint={t("cartographie.hintScope")}>
                <select
                  className={inputClass}
                  value={entry.scope ?? "relation"}
                  onChange={(event) =>
                    patchLegend(index, { scope: event.target.value as LegendEntryDraft["scope"] })
                  }
                >
                  <option value="relation">{t("cartographie.scopeRelation")}</option>
                  <option value="group">{t("cartographie.scopeGroup")}</option>
                </select>
              </Field>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() =>
            onChange({
              ...draft,
              legend: {
                title: draft.legend?.title,
                entries: [
                  ...legendEntries,
                  {
                    id: `type-${legendEntries.length + 1}`,
                    label: t("cartographie.newLegendEntry"),
                    scope: "relation",
                  },
                ],
              },
            })
          }
          title={t("cartographie.addLegendHint")}
          className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {t("cartographie.addLegend")}
        </button>
      </section>

      <datalist id="cartographie-legend-ids">
        {legendEntries.map((entry) => (
          <option key={`option-${entry.id}`} value={entry.id} />
        ))}
      </datalist>
    </div>
  );
}
