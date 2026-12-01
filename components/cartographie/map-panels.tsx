"use client";

import { ChevronDown, Crosshair, RotateCcw, Search, X } from "lucide-react";
import { useState } from "react";

import { useI18n } from "@/lib/i18n";
import type { ResolvedPerson, ResolvedRelation } from "@/lib/cartographie/schema";
import type { KindOption, MapStats } from "@/lib/cartographie/view";
import { groupOptions } from "@/lib/cartographie/view";
import type { ResolvedDocument } from "@/lib/cartographie/schema";

/**
 * Panneaux de la carte : recherche, reglages, filtres, details, legende, aide.
 *
 * REGLE DE STRUCTURE (NF-UX)
 * Un seul jeu de composants sert les deux dispositions : empiles dans une colonne
 * a droite sur grand ecran, onglet par onglet dans une feuille basse sur mobile.
 * Dupliquer le balisage pour chaque taille produirait deux verites (identifiants
 * en double, libelles qui divergent) ; ici c'est la POSITION qui change, pas le
 * contenu.
 */

export function PanelSection({
  title,
  hint,
  children,
  defaultOpen = true,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b border-border/60 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        title={hint ?? title}
        className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "" : "-rotate-90"}`}
          aria-hidden="true"
        />
      </button>
      {open ? <div className="flex flex-col gap-3 px-3 pb-3">{children}</div> : null}
    </section>
  );
}

export function AggregateToggle({
  checked,
  onChange,
  hint,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint: string;
}) {
  const { t } = useI18n();
  return (
    <ToggleField
      label={t("cartographie.settingsAggregate")}
      checked={checked}
      hint={hint}
      onChange={onChange}
    />
  );
}

export function SliderField({
  id,
  label,
  value,
  min,
  max,
  step,
  suffix,
  hint,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  hint: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1" title={hint}>
      <label htmlFor={id} className="flex items-baseline justify-between text-xs font-medium text-foreground">
        <span>{label}</span>
        <span className="text-muted-foreground">
          {value}
          {suffix ?? ""}
        </span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        title={hint}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-6 w-full accent-royal-blue"
      />
    </div>
  );
}

export function ToggleField({
  label,
  checked,
  hint,
  onChange,
}: {
  label: string;
  checked: boolean;
  hint: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      title={hint}
      className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
        checked
          ? "border-primary/60 bg-primary/10 font-medium text-foreground"
          : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
      }`}
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className={`inline-block h-3.5 w-7 rounded-full border transition-colors ${
          checked ? "border-primary bg-primary" : "border-border bg-muted"
        }`}
      />
    </button>
  );
}

export function CheckboxRow({
  id,
  label,
  hint,
  checked,
  count,
  color,
  lineStyle,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  count?: number;
  color?: string;
  lineStyle?: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label htmlFor={id} title={hint} className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-3.5 w-3.5 accent-royal-blue"
      />
      {color ? (
        <span
          aria-hidden="true"
          className={`inline-block h-2.5 w-4 shrink-0 ${lineStyle === "dashed" || lineStyle === "dotted" ? "opacity-70" : ""}`}
          style={{ backgroundColor: color }}
        />
      ) : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {typeof count === "number" ? <span className="text-muted-foreground">{count}</span> : null}
    </label>
  );
}

export function SearchField({
  value,
  resultCount,
  onChange,
  inputRef,
}: {
  value: string;
  resultCount: number;
  onChange: (value: string) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}) {
  const { t } = useI18n();
  return (
    <div className="relative min-w-0 flex-1">
      <label htmlFor="cartographie-search" className="sr-only">
        {t("cartographie.searchLabel")}
      </label>
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input
        id="cartographie-search"
        ref={inputRef}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("cartographie.searchPlaceholder")}
        title={t("cartographie.searchHint")}
        className="w-full rounded-md border border-border bg-card py-1.5 pl-8 pr-16 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      />
      <span className="pointer-events-none absolute right-8 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">
        {value ? t("cartographie.searchCount", { count: resultCount }) : ""}
      </span>
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          title={t("cartographie.searchClear")}
          aria-label={t("cartographie.searchClear")}
          className="absolute right-1.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export function StatsBar({ stats }: { stats: MapStats }) {
  const { t } = useI18n();
  const items = [
    { label: t("cartographie.statPeople"), value: `${stats.visiblePeople}/${stats.totalPeople}` },
    { label: t("cartographie.statLinks"), value: `${stats.visibleRelations}/${stats.totalRelations}` },
    { label: t("cartographie.statHidden"), value: String(stats.hiddenPeople) },
    { label: t("cartographie.statZoom"), value: `${stats.zoomPercent}%` },
  ];
  return (
    <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground" aria-label={t("cartographie.statsLabel")}>
      {items.map((item) => (
        <li key={item.label} className="inline-flex items-center gap-1">
          <span>{item.label}</span>
          <span className="font-semibold text-foreground">{item.value}</span>
        </li>
      ))}
      {stats.truncated ? (
        <li className="inline-flex items-center gap-1 rounded-full border border-amber-500/50 bg-amber-500/10 px-2 py-0.5 text-amber-700 dark:text-amber-300">
          {t("cartographie.statTruncated")}
        </li>
      ) : null}
    </ul>
  );
}

export function FiltersPanel({
  document,
  kinds,
  hiddenKinds,
  hiddenPeople,
  onToggleKind,
  onToggleGroup,
  onFocusGroup,
  onRestoreAll,
  groupHidden,
}: {
  document: ResolvedDocument;
  kinds: KindOption[];
  hiddenKinds: string[];
  hiddenPeople: string[];
  onToggleKind: (id: string, visible: boolean) => void;
  onToggleGroup: (id: string, visible: boolean) => void;
  /** Accordeon au clavier : isoler un groupe sans viser un noeud du canvas. */
  onFocusGroup: (id: string) => void;
  onRestoreAll: () => void;
  groupHidden: string[];
}) {
  const { t } = useI18n();
  const groups = groupOptions(document);
  const hiddenNames = hiddenPeople
    .map((id) => document.people.find((person) => person.id === id)?.name ?? id)
    .slice(0, 6);

  return (
    <>
      <PanelSection title={t("cartographie.filtersKinds")} hint={t("cartographie.filtersKindsHint")}>
        {kinds.length === 0 ? (
          <p className="text-xs text-muted-foreground">{t("cartographie.filtersNone")}</p>
        ) : (
          kinds.map((kind) => (
            <CheckboxRow
              key={kind.id}
              id={`kind-${kind.id}`}
              label={kind.label}
              hint={t("cartographie.filtersKindHint", { label: kind.label })}
              checked={!hiddenKinds.includes(kind.id)}
              count={kind.count}
              color={kind.color}
              lineStyle={kind.lineStyle}
              onChange={(visible) => onToggleKind(kind.id, visible)}
            />
          ))
        )}
      </PanelSection>

      {groups.length > 0 ? (
        <PanelSection title={t("cartographie.filtersGroups")} hint={t("cartographie.filtersGroupsHint")}>
          {groups.map((group) => (
            <div key={group.id} className="flex items-center gap-1">
              <div className="min-w-0 flex-1">
                <CheckboxRow
                  id={`group-${group.id}`}
                  label={group.label}
                  hint={t("cartographie.filtersGroupHint", { label: group.label })}
                  checked={!groupHidden.includes(group.id)}
                  count={group.count}
                  color={group.color}
                  onChange={(visible) => onToggleGroup(group.id, visible)}
                />
              </div>
              <button
                type="button"
                onClick={() => onFocusGroup(group.id)}
                title={t("cartographie.filtersGroupFocus", { label: group.label })}
                aria-label={t("cartographie.filtersGroupFocus", { label: group.label })}
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </PanelSection>
      ) : null}

      <PanelSection title={t("cartographie.filtersHidden")} hint={t("cartographie.filtersHiddenHint")}>
        {hiddenPeople.length === 0 ? (
          <p className="text-xs text-muted-foreground">{t("cartographie.filtersNoHidden")}</p>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">
              {hiddenNames.join(", ")}
              {hiddenPeople.length > hiddenNames.length ? ` +${hiddenPeople.length - hiddenNames.length}` : ""}
            </p>
            <button
              type="button"
              onClick={onRestoreAll}
              title={t("cartographie.filtersRestoreHint")}
              className="inline-flex items-center gap-1.5 self-start rounded-md border border-border px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t("cartographie.filtersRestore")}
            </button>
          </>
        )}
      </PanelSection>
    </>
  );
}

export function DetailsCard({
  person,
  relation,
  people,
  onSelect,
  groupLabel,
  links,
  onCenter,
  onHide,
  onConnect,
  onEdit,
  onEditRelation,
  onClose,
}: {
  person: ResolvedPerson | null;
  relation: ResolvedRelation | null;
  /** Personnes affichees : sert au choix au clavier, sans viser la toile. */
  people: ResolvedPerson[];
  onSelect: (id: string) => void;
  /** Libelle lisible du groupe (celui de la legende), et non son identifiant. */
  groupLabel?: string;
  links: Array<{ label?: string; kind?: string; color: string; otherName: string }>;
  onCenter: () => void;
  onHide: () => void;
  onConnect?: (toId: string) => void;
  onEdit: () => void;
  onEditRelation: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  /** Cible du lien a creer : le chemin sans toile, accessible au clavier. */
  const [connectTarget, setConnectTarget] = useState<string>("");

  if (!person && !relation) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-xs text-muted-foreground">{t("cartographie.detailsEmpty")}</p>
        {/* Chemin sans canvas : la selection doit exister au clavier et au lecteur
            d'ecran, pas seulement sous un clic sur un pixel. */}
        <label htmlFor="cartographie-person-picker" className="flex flex-col gap-1 text-xs" title={t("cartographie.detailsPickHint")}>
          <span className="font-medium text-foreground">{t("cartographie.detailsPick")}</span>
          <select
            id="cartographie-person-picker"
            value=""
            onChange={(event) => {
              if (event.target.value) onSelect(event.target.value);
            }}
            className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <option value="">{t("cartographie.detailsPickPlaceholder")}</option>
            {people.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    );
  }

  if (relation && !person) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold">{relation.label ?? t("cartographie.noLabel")}</p>
          <button
            type="button"
            onClick={onClose}
            title={t("cartographie.detailsClose")}
            aria-label={t("cartographie.detailsClose")}
            className="inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <span aria-hidden="true" className="inline-block h-1 w-6 rounded-full" style={{ backgroundColor: relation.color }} />
          {relation.kind ?? relation.lineStyle} · {relation.direction}
        </p>
        <button
          type="button"
          onClick={onEditRelation}
          title={t("cartographie.detailsEditRelationHint")}
          className="self-start rounded-md border border-border px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          {t("cartographie.detailsEditRelation")}
        </button>
      </div>
    );
  }

  if (!person) return null;

  const otherPeople = people.filter((one) => one.id !== person.id);

  return (
    <div className="flex flex-col gap-2">
      {onConnect && otherPeople.length > 0 ? (
        <div className="flex flex-col gap-1.5 rounded-md border border-border bg-muted/30 p-2">
          <label className="flex flex-col gap-1 text-xs">
            <span className="text-muted-foreground">{t("cartographie.linkTo")}</span>
            <select
              value={connectTarget}
              aria-label={t("cartographie.linkTo")}
              title={t("cartographie.hintLinkTo")}
              onChange={(event) => setConnectTarget(event.target.value)}
              className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground"
            >
              <option value="">{t("cartographie.linkChoose")}</option>
              {otherPeople.map((one) => (
                <option key={one.id} value={one.id}>
                  {one.name || one.id}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={!connectTarget}
            onClick={() => {
              if (!connectTarget) return;
              onConnect(connectTarget);
              setConnectTarget("");
            }}
            title={t("cartographie.linkActionHint")}
            className="self-start rounded-md border border-royal-blue px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            {t("cartographie.linkAction")}
          </button>
        </div>
      ) : null}

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{person.name}</p>
          {person.subtitle ? <p className="truncate text-xs text-muted-foreground">{person.subtitle}</p> : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          title={t("cartographie.detailsClose")}
          aria-label={t("cartographie.detailsClose")}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: person.color }} />
        {(groupLabel ?? person.group) ? `${groupLabel ?? person.group} · ` : ""}
        {t("cartographie.detailsLinks", { count: links.length })}
      </p>

      {person.notes ? <p className="text-xs leading-relaxed text-muted-foreground">{person.notes}</p> : null}

      {links.length > 0 ? (
        <ul className="flex flex-col gap-1">
          {links.map((link, index) => (
            <li key={`${link.otherName}-${index}`} className="flex items-center gap-2 text-xs">
              <span aria-hidden="true" className="inline-block h-1 w-4 shrink-0 rounded-full" style={{ backgroundColor: link.color }} />
              <span className="min-w-0 flex-1 truncate">
                {link.label ? `${link.label} : ` : ""}
                {link.otherName}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted-foreground">{t("cartographie.detailsNoLinks")}</p>
      )}

      <div className="mt-1 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={onCenter}
          title={t("cartographie.detailsCenterHint")}
          className="rounded-md border border-border px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          {t("cartographie.detailsCenter")}
        </button>
        <button
          type="button"
          onClick={onHide}
          title={t("cartographie.detailsHideHint")}
          className="rounded-md border border-border px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          {t("cartographie.detailsHide")}
        </button>
        <button
          type="button"
          onClick={onEdit}
          title={t("cartographie.detailsEditHint")}
          className="rounded-md border border-border px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          {t("cartographie.detailsEdit")}
        </button>
      </div>
    </div>
  );
}

export function LegendList({ document }: { document: ResolvedDocument }) {
  const { t } = useI18n();
  const relations = document.legend.entries.filter((entry) => entry.scope === "relation");
  const groups = document.legend.entries.filter((entry) => entry.scope === "group");

  return (
    <div className="flex flex-col gap-3">
      {relations.length > 0 ? (
        <div>
          <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {t("cartographie.legendRelations")}
          </p>
          <ul className="flex flex-col gap-1">
            {relations.map((entry) => (
              <li key={entry.id} className="flex items-center gap-2 text-xs">
                <span
                  aria-hidden="true"
                  className="inline-block h-0.5 w-6 shrink-0"
                  style={{
                    backgroundColor: entry.color,
                    borderTop:
                      entry.lineStyle === "dashed" || entry.lineStyle === "dotted"
                        ? `2px ${entry.lineStyle} ${entry.color}`
                        : undefined,
                  }}
                />
                <span className="truncate">{entry.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {groups.length > 0 ? (
        <div>
          <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {t("cartographie.legendGroups")}
          </p>
          <ul className="flex flex-col gap-1">
            {groups.map((entry) => (
              <li key={entry.id} className="flex items-center gap-2 text-xs">
                <span aria-hidden="true" className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="truncate">{entry.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="border-t border-border/60 pt-2">
        <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {t("cartographie.legendInteractions")}
        </p>
        <ul className="flex flex-col gap-0.5 text-[11px] text-muted-foreground">
          <li>{t("cartographie.legendInteractionClick")}</li>
          <li>{t("cartographie.legendInteractionDouble")}</li>
          <li>{t("cartographie.legendInteractionDrag")}</li>
        </ul>
      </div>
    </div>
  );
}

export function HelpList() {
  const { t } = useI18n();
  const rows = [
    ["+ / -", t("cartographie.helpZoom")],
    ["0", t("cartographie.helpReset")],
    ["F", t("cartographie.helpSearch")],
    ["V", t("cartographie.helpView")],
    ["L", t("cartographie.helpLegend")],
    ["C", t("cartographie.helpCenter")],
    ["H", t("cartographie.helpHide")],
    ["G", t("cartographie.helpPlacement")],
    ["R", t("cartographie.helpLink")],
    ["?", t("cartographie.helpHelp")],
    ["Echap", t("cartographie.helpEscape")],
  ];
  return (
    <dl className="flex flex-col gap-1 text-xs">
      {rows.map(([key, label]) => (
        <div key={key} className="flex items-baseline gap-2">
          <dt className="w-12 shrink-0 rounded border border-border bg-muted/50 px-1.5 py-0.5 text-center font-mono text-[10px]">
            {key}
          </dt>
          <dd className="min-w-0 flex-1 text-muted-foreground">{label}</dd>
        </div>
      ))}
    </dl>
  );
}
