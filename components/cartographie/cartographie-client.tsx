"use client";

import dynamic from "next/dynamic";
import { useCallback, useDeferredValue, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Activity, Download, FileText, Filter, Info, Layers, LayoutGrid, Network, PanelRightOpen, Printer, Table2, Trash2, Upload, Waypoints, X } from "lucide-react";

import {
  AggregateToggle,
  DetailsCard,
  FiltersPanel,
  HelpList,
  LegendList,
  SearchField,
  SliderField,
  StatsBar,
  ToggleField,
} from "@/components/cartographie/map-panels";
import { DEFAULT_SETTINGS, MapView, type MapHandle, type MapSettings } from "@/components/cartographie/map-view";
import type { Graph3DHandle } from "@/components/cartographie/graph-3d";
import { EditorPanels } from "@/components/cartographie/editor-panels";
import { TableView, TreeView } from "@/components/cartographie/table-tree-views";
import { dataUrlToBlob, downloadBlob } from "@/lib/download";
import { useI18n } from "@/lib/i18n";
import { downloadText, renderImageBlob, safeFilename } from "@/lib/cartographie/export";
import { buildTrends } from "@/lib/cartographie/trends";
import { TrendsPanel } from "@/components/cartographie/trends-panel";
import { MatrixView } from "@/components/cartographie/matrix-view";
import { forceLayout, treeLayout, type Positions, type Vec3 } from "@/lib/cartographie/layout";
import { parseCartographie, serializeDocument, toDraft } from "@/lib/cartographie/parse";
import {
  SAMPLE_DOCUMENT,
  emptyDocument,
  resolveDocument,
  type CartographieDocumentInput,
  type ResolvedRelation,
} from "@/lib/cartographie/schema";
import {
  EMPTY_FILTERS,
  aggregateByGroup,
  computeStats,
  filterMap,
  groupOptions,
  kindOptions,
  limitMap,
  mergeParallelRelations,
  shouldSuggestAggregation,
  type MapFilters,
} from "@/lib/cartographie/view";
import { PEOPLE_AGGREGATE, PEOPLE_TREND, RELATIONS_HARD } from "@/lib/cartographie/limits";
import { SLIDER_BOUNDS } from "@/lib/cartographie/settings";

type ViewMode = "graph" | "galaxy" | "tree" | "table" | "trend" | "matrix";

const Graph3D = dynamic(
  () => import("@/components/cartographie/graph-3d").then((mod) => mod.Graph3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[260px] items-center justify-center rounded-xl border border-border bg-card">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
      </div>
    ),
  },
);
type Tab = "views" | "import" | "edit" | "source";
type SheetTab = "details" | "settings" | "filters" | "legend" | "help";

const VIEWS: Array<{ id: ViewMode; icon: typeof Network; labelKey: string }> = [
  { id: "graph", icon: Network, labelKey: "cartographie.viewGraph" },
  { id: "galaxy", icon: Waypoints, labelKey: "cartographie.viewGalaxy" },
  { id: "tree", icon: FileText, labelKey: "cartographie.viewTree" },
  { id: "table", icon: Table2, labelKey: "cartographie.viewTable" },
  // « Tendances » n'est pas un mode degrade : c'est le mode qui repond aux
  // questions qu'on se pose devant un grand document (ou sont les gens, quels
  // liens dominent, est-ce que ca circule, qui est isole). Il est disponible a
  // TOUTE taille, et devient le mode par defaut quand le detail ne l'est plus.
  { id: "trend", icon: Activity, labelKey: "cartographie.viewTrend" },
  // La matrice repond a « qui relie qui », la ou la toile montre des liens sans
  // dire entre quels groupes ils vont. Unite d'affichage : la case.
  { id: "matrix", icon: LayoutGrid, labelKey: "cartographie.viewMatrix" },
];

const SHEET_TABS: Array<{ id: SheetTab; icon: typeof Network; labelKey: string }> = [
  { id: "details", icon: Info, labelKey: "cartographie.detailsTitle" },
  { id: "settings", icon: PanelRightOpen, labelKey: "cartographie.settingsTitle" },
  { id: "filters", icon: Filter, labelKey: "cartographie.filtersTitle" },
  { id: "legend", icon: Layers, labelKey: "cartographie.legendCardTitle" },
  { id: "help", icon: Info, labelKey: "cartographie.helpTitle" },
];

export function CartographieClient() {
  const { t } = useI18n();
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const background = dark ? "#0b1220" : "#ffffff";

  const [draft, setDraft] = useState<CartographieDocumentInput>(SAMPLE_DOCUMENT);
  // L'exemple est un point de depart, pas une donnee de l'application : tant que la
  // reference n'a pas change, on le dit, et on offre la sortie.
  const isSample = draft === SAMPLE_DOCUMENT;
  const [tab, setTab] = useState<Tab>("views");
  const [view, setView] = useState<ViewMode>("graph");
  const [settings, setSettings] = useState<MapSettings>(DEFAULT_SETTINGS);
  const [filters, setFilters] = useState<MapFilters>(EMPTY_FILTERS);
  const [hiddenGroups, setHiddenGroups] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedRelation, setSelectedRelation] = useState<ResolvedRelation | null>(null);
  const [placement, setPlacement] = useState(false);
  const [linking, setLinking] = useState(false);
  const [linkNotice, setLinkNotice] = useState<string | null>(null);

  const [manualPositions, setManualPositions] = useState<Record<string, Vec3>>({});
  const [zoomPercent, setZoomPercent] = useState(100);
  const [importText, setImportText] = useState("");
  const [importProblems, setImportProblems] = useState<string[]>([]);
  const [importedName, setImportedName] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetTab, setSheetTab] = useState<SheetTab>("settings");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapRef = useRef<MapHandle | null>(null);
  const graphRef = useRef<Graph3DHandle | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const resolved = useMemo(() => resolveDocument(draft), [draft]);
  const document = resolved.document;

  /** Le detail par noeud n'est pas seulement lent au-dela de people.trend : il est illisible. */
  const detailUnavailable = document.people.length > PEOPLE_TREND;

  // Masquer un groupe se resout en personnes masquees : un seul filtre circule
  // ensuite, donc la toile, le tableau et le compteur ne peuvent pas diverger.
  const effectiveFilters = useMemo<MapFilters>(() => {
    const groupMembers = new Set(
      document.people.filter((person) => person.group && hiddenGroups.includes(person.group)).map((person) => person.id)
    );
    return {
      ...filters,
      hiddenPeople: [...new Set([...filters.hiddenPeople, ...groupMembers])],
    };
  }, [document.people, filters, hiddenGroups]);

  const filtered = useMemo(() => filterMap(document, effectiveFilters), [document, effectiveFilters]);
  const limited = useMemo(
    () => limitMap(filtered, settings.displayLimit),
    [filtered, settings.displayLimit]
  );

  const aggregatedActive = settings.aggregate && !filters.group;

  const displayDocument = useMemo(() => {
    const detailed = { ...document, people: limited.people, relations: limited.relations };
    return aggregatedActive ? aggregateByGroup(detailed) : detailed;
  }, [aggregatedActive, document, limited.people, limited.relations]);

  const displayRelations = useMemo(
    () =>
      aggregatedActive
        ? displayDocument.relations
        : mergeParallelRelations(limited.relations),
    [aggregatedActive, displayDocument.relations, limited.relations]
  );

  const mapDocument = useMemo(
    () => ({ ...displayDocument, relations: displayRelations }),
    [displayDocument, displayRelations]
  );

  const limitedDocument = useMemo(
    () => ({ ...document, people: limited.people, relations: limited.relations }),
    [document, limited.people, limited.relations],
  );
  const trends = useMemo(() => buildTrends(document), [document]);
  const trendDocument = useMemo(() => aggregateByGroup(limitedDocument), [limitedDocument]);
  const ids = useMemo(() => displayDocument.people.map((person) => person.id), [displayDocument.people]);
  const edges = useMemo(
    () => displayRelations.map((relation) => [relation.from, relation.to] as [string, string]),
    [displayRelations]
  );

  // La simulation coute 60 ms a 200 personnes : la relancer a chaque pixel de
  // curseur fait sauter la carte. La valeur differee laisse le curseur suivre le
  // doigt, et la disposition se met a jour des que le geste se calme.
  const deferredSpacing = useDeferredValue(settings.spacing);
  const layoutPending = deferredSpacing !== settings.spacing;

  const layoutPositions = useMemo<Positions>(() => {
    if (view === "tree") return treeLayout(ids, edges, document.root);
    return forceLayout(ids, edges, view === "galaxy" ? 3 : 2, {
      seed: 7,
      spread: Math.max(60, deferredSpacing) * 2,
    });
  }, [deferredSpacing, document.root, edges, ids, view]);

  const positions = useMemo<Positions>(() => {
    if (Object.keys(manualPositions).length === 0) return layoutPositions;
    const merged: Positions = { ...layoutPositions };
    for (const [id, position] of Object.entries(manualPositions)) {
      if (merged[id]) merged[id] = position;
    }
    return merged;
  }, [layoutPositions, manualPositions]);

  const stats = useMemo(
    () => computeStats(document, filtered, zoomPercent / 100, limited.truncated),
    [document, filtered, limited.truncated, zoomPercent]
  );

  const kinds = useMemo(() => kindOptions(document), [document]);
  const groups = useMemo(() => groupOptions(document), [document]);
  const focusGroupLabel = filters.group
    ? (groups.find((group) => group.id === filters.group)?.label ?? filters.group)
    : "";

  const selectedPerson = useMemo(
    () => document.people.find((person) => person.id === selectedId) ?? null,
    [document.people, selectedId]
  );

  const selectedGroupLabel = useMemo(() => {
    if (!selectedPerson?.group) return undefined;
    return (
      document.legend.entries.find((entry) => entry.id === selectedPerson.group)?.label ??
      selectedPerson.group
    );
  }, [document.legend.entries, selectedPerson]);

  const selectedLinks = useMemo(() => {
    if (!selectedId) return [];
    return document.relations
      .filter((relation) => relation.from === selectedId || relation.to === selectedId)
      .map((relation) => {
        const otherId = relation.from === selectedId ? relation.to : relation.from;
        const other = document.people.find((person) => person.id === otherId);
        return {
          label: relation.label,
          kind: relation.kind,
          color: relation.color,
          otherName: other?.name ?? otherId,
        };
      });
  }, [document.people, document.relations, selectedId]);

  const analysis = useCallback(
    (text: string, filename?: string, bytes?: number) => {
      const result = parseCartographie(text, filename, { bytes });
      setImportProblems(result.problems);
      if (result.document.people.length > 0) {
        setDraft(toDraft(result.document));
        setImportedName(filename ?? null);
        setFilters(EMPTY_FILTERS);
        setHiddenGroups([]);
        setManualPositions({});
        setSelectedId(null);
        setSelectedRelation(null);
        setTab("views");
        if (result.document.people.length > PEOPLE_TREND) {
          // Au-dela de 500 personnes, un nom ne se retrouve plus : le mode
          // Tendances n'est pas un repli, c'est le seul mode qui repond.
          setView("trend");
          setLinkNotice(
            t("cartographie.openTrend", {
              people: result.document.people.length,
              limit: PEOPLE_TREND,
            })
          );
        } else {
          setLinkNotice(null);
        }
        setExportNotice(
          t("cartographie.importDone", {
            people: result.document.people.length,
            relations: result.document.relations.length,
          })
        );
      }
      return result;
    },
    [t]
  );

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      const text = await file.text();
      setImportText(text);
      analysis(text, file.name, file.size);
    },
    [analysis]
  );

  const baseName = safeFilename(document.title || importedName || "", "cartographie");

  /**
   * Cree un lien entre deux personnes, avec les trois refus nommes : soi-meme, le
   * plafond, et le cas ou le document n'a pas de personnes. Un lien cree prend le
   * premier type de la legende : c'est une valeur par defaut VISIBLE, modifiable
   * dans l'onglet Modifier, plutot qu'un type invisible invente.
   */
  const connect = useCallback(
    (from: string, to: string) => {
      const nameOf = (id: string) => resolved.document.people.find((one) => one.id === id)?.name ?? id;
      if (from === to) {
        setLinkNotice(t("cartographie.linkSelf"));
        return;
      }
      const relations = draft.relations ?? [];
      if (relations.length >= RELATIONS_HARD) {
        setLinkNotice(t("cartographie.relationLimit", { limit: RELATIONS_HARD }));
        return;
      }
      const entry = draft.legend?.entries?.[0];
      setDraft({
        ...draft,
        relations: [...relations, { from, to, kind: entry?.id, direction: "forward" }],
      });
      setLinkNotice(t("cartographie.linkCreated", { from: nameOf(from), to: nameOf(to) }));
    },
    [draft, resolved.document.people, t]
  );

  const connectFromSelection = useCallback(
    (to: string) => {
      if (!selectedId) return;
      connect(selectedId, to);
    },
    [connect, selectedId]
  );

  const exportImage = useCallback(
    async (mime: "image/png" | "image/jpeg") => {
      if (view === "galaxy" && graphRef.current) {
        const dataUrl = graphRef.current.capture(mime);
        if (dataUrl) {
          const blob = dataUrlToBlob(dataUrl, mime);
          const extension = mime === "image/png" ? "png" : "jpg";
          downloadBlob(`${baseName}.${extension}`, blob);
          setExportNotice(t("cartographie.exportDone", { file: `${baseName}.${extension}` }));
          return;
        }
      }
      // On exporte la disposition AFFICHEE, arbre compris : un export qui ne
      // correspond pas a la vue contredit le libelle du bouton.
      const exportPositions = positions;
      const blob = await renderImageBlob(mapDocument,
        {
          positions: exportPositions,
          showLabels: settings.showLabels,
          showLegend: settings.showLegend,
          background,
          dark,
          rotation: view === "galaxy" ? { x: 0.34, y: 0.6 } : { x: 0, y: 0 },
          nodeSize: settings.nodeSize,
          edgeThickness: settings.edgeThickness,
          showEdgeLabels: settings.showEdgeLabels,
        },
        mime
      );
      if (!blob) {
        setExportNotice(t("cartographie.exportFailed"));
        return;
      }
      const extension = mime === "image/png" ? "png" : "jpg";
      downloadBlob(`${baseName}.${extension}`, blob);
      setExportNotice(t("cartographie.exportDone", { file: `${baseName}.${extension}` }));
    },
    [background, baseName, dark, graphRef, mapDocument, positions, settings, t, view]
  );

  const exportText = useCallback(
    (format: "json" | "yaml" | "csv") => {
      const mime =
        format === "json" ? "application/json" : format === "yaml" ? "application/yaml" : "text/csv";
      downloadText(`${baseName}.${format}`, serializeDocument(document, format), mime);
      setExportNotice(t("cartographie.exportDone", { file: `${baseName}.${format}` }));
    },
    [baseName, document, t]
  );

  const toggleKind = useCallback((id: string, visible: boolean) => {
    setFilters((previous) => ({
      ...previous,
      hiddenKinds: visible
        ? previous.hiddenKinds.filter((kind) => kind !== id)
        : [...previous.hiddenKinds, id],
    }));
  }, []);

  const toggleGroup = useCallback((id: string, visible: boolean) => {
    setHiddenGroups((previous) =>
      visible ? previous.filter((group) => group !== id) : [...previous, id]
    );
  }, []);

  const hidePerson = useCallback((id: string) => {
    setFilters((previous) => ({
      ...previous,
      hiddenPeople: [...new Set([...previous.hiddenPeople, id])],
    }));
    setSelectedId(null);
  }, []);

  const restoreFilters = useCallback(() => {
    setFilters((previous) => ({ ...previous, hiddenPeople: [], group: "" }));
    setHiddenGroups([]);
  }, []);

  const patchSettings = useCallback((patch: Partial<MapSettings>) => {
    setSettings((previous) => ({ ...previous, ...patch }));
  }, []);

  const clearDocument = useCallback(() => {
    setDraft(emptyDocument());
    setImportProblems([]);
    setImportedName(null);
    setImportText("");
    setFilters(EMPTY_FILTERS);
    setHiddenGroups([]);
    setManualPositions({});
    setSelectedId(null);
    setSelectedRelation(null);
  }, []);

  const selectPerson = useCallback((id: string | null) => {
    // Un noeud de groupe n'est pas une personne : le cliquer DEPLIE le groupe
    // (accordéon). C'est la sortie du regroupement, sans menu supplementaire.
    if (id?.startsWith("group:")) {
      setFilters((previous) => ({ ...previous, group: id.slice("group:".length) }));
      setSelectedId(null);
      setSelectedRelation(null);
      return;
    }
    setSelectedId(id);
    if (id) setSheetTab("details");
  }, []);

  return (
    <div className="flex h-full min-h-0 flex-col gap-3" data-cartographie-print>
      <header className="shrink-0">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("cartographie.title")}</h1>
        <p className="mt-1 hidden max-w-4xl text-sm text-muted-foreground sm:block">
          {t("cartographie.subtitle")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground sm:hidden">{t("cartographie.subtitleShort")}</p>
        <p className="mt-1 hidden text-[11px] leading-snug text-muted-foreground xl:block" title={t("cartographie.privacyHint")}>
          {t("cartographie.privacy")}
        </p>
      </header>

      {isSample ? (
        <div
          role="status"
          className="flex shrink-0 flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs"
        >
          <span className="min-w-0 flex-1">{t("cartographie.sampleBanner")}</span>
          <button
            type="button"
            onClick={clearDocument}
            title={t("cartographie.sampleBannerClear")}
            className="rounded-md border border-border bg-card px-2.5 py-1.5 font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            {t("cartographie.sampleBannerClear")}
          </button>
          <button
            type="button"
            onClick={() => setTab("import")}
            title={t("cartographie.sampleBannerImport")}
            className="rounded-md border border-primary bg-primary/10 px-2.5 py-1.5 font-medium text-foreground transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            {t("cartographie.sampleBannerImport")}
          </button>
        </div>
      ) : null}

      <div
        className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label={t("cartographie.tabsLabel")}
      >
        {(
          [
            { id: "views" as Tab, label: t("cartographie.tabViews") },
            { id: "import" as Tab, label: t("cartographie.tabImport") },
            { id: "edit" as Tab, label: t("cartographie.tabEdit") },
            { id: "source" as Tab, label: t("cartographie.tabSource") },
          ] as const
        ).map((entry) => (
          <button
            key={entry.id}
            id={`cartographie-tab-${entry.id}`}
            role="tab"
            type="button"
            aria-selected={tab === entry.id}
            aria-controls={`cartographie-panel-${entry.id}`}
            onClick={() => setTab(entry.id)}
            title={entry.label}
            className={`shrink-0 rounded-md border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
              tab === entry.id
                ? "border-primary bg-primary/10 font-medium text-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`cartographie-panel-${tab}`}
        aria-labelledby={`cartographie-tab-${tab}`}
        className={tab === "views" ? "flex min-h-0 flex-1 flex-col gap-3 overflow-hidden" : "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto"}
      >
      {tab === "views" ? (
        <div className="grid h-full min-h-0 items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-3" aria-label={t("cartographie.viewsLabel")}>
            <div className="flex flex-wrap items-center gap-1.5">
              {VIEWS.map((entry) => {
                const needsDetail = entry.id === "graph" || entry.id === "galaxy";
                const disabled = needsDetail && detailUnavailable;
                return (
                <button
                  key={entry.id}
                  type="button"
                  aria-pressed={view === entry.id}
                  disabled={disabled}
                  onClick={() => setView(entry.id)}
                  title={
                    disabled
                      ? t("cartographie.detailUnavailable", { limit: PEOPLE_TREND })
                      : t(entry.labelKey)
                  }
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                    view === entry.id
                      ? "border-primary bg-primary/10 font-medium text-foreground"
                      : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <entry.icon className="h-4 w-4" aria-hidden="true" />
                  {t(entry.labelKey)}
                </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SearchField
                value={filters.query}
                resultCount={filtered.people.length}
                onChange={(query) => setFilters((previous) => ({ ...previous, query }))}
                inputRef={searchInputRef}
              />
              <button
                type="button"
                onClick={() => setSheetOpen((value) => !value)}
                title={t("cartographie.panelsOpen")}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-sm text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:hidden"
              >
                <PanelRightOpen className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{t("cartographie.panelsOpen")}</span>
              </button>
            </div>

            <StatsBar stats={stats} />

            {/* Le curseur bouge avant que la disposition ne soit recalculee : le dire
                evite de lire un figement comme une panne. */}
            {layoutPending ? (
              <p role="status" className="text-[11px] text-muted-foreground">
                {t("cartographie.layoutPending")}
              </p>
            ) : null}

            {/* Au-dela du seuil lisible, la strategie est PROPOSEE, pas imposee :
                regrouper change ce qu'on voit, donc la decision revient au lecteur. */}
            {!settings.aggregate && !filters.group && shouldSuggestAggregation(filtered.people.length) ? (
              <div className="flex flex-wrap items-center gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-muted-foreground">
                <p className="min-w-0 flex-1">
                  {t("cartographie.aggregateSuggested", {
                    limit: PEOPLE_AGGREGATE,
                    count: filtered.people.length,
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => patchSettings({ aggregate: true })}
                  title={t("cartographie.settingsAggregateHint")}
                  className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  {t("cartographie.aggregateEnable")}
                </button>
              </div>
            ) : null}

            {aggregatedActive ? (
              <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                <p className="min-w-0 flex-1">
                  {t("cartographie.aggregateActive", { count: mapDocument.people.length })}
                </p>
                <button
                  type="button"
                  onClick={() => patchSettings({ aggregate: false })}
                  title={t("cartographie.aggregateDisableHint")}
                  className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  {t("cartographie.aggregateDisable")}
                </button>
              </div>
            ) : null}

            {filters.group ? (
              <div className="flex flex-wrap items-center gap-2 rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-sm">
                <p className="min-w-0 flex-1">
                  {t("cartographie.groupFocus", { label: focusGroupLabel })}
                </p>
                <button
                  type="button"
                  onClick={() => setFilters((previous) => ({ ...previous, group: "" }))}
                  title={t("cartographie.groupFocusClearHint")}
                  className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  {t("cartographie.groupFocusClear")}
                </button>
              </div>
            ) : null}

            <p role="status" aria-live="polite" className="sr-only">
              {selectedPerson
                ? t("cartographie.announceSelection", { name: selectedPerson.name })
                : t("cartographie.announceFiltered", {
                    visible: filtered.people.length,
                    total: document.people.length,
                  })}
            </p>

            {linkNotice ? (
              <p role="status" className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                {linkNotice}
              </p>
            ) : null}

            {exportNotice ? (
              <p role="status" className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                {exportNotice}
              </p>
            ) : null}

            {filtered.people.length === 0 && filters.query ? (
              <p className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-muted-foreground">
                {t("cartographie.searchEmpty", { query: filters.query })}
              </p>
            ) : null}

            {view === "trend" ? (
              <MapView
                key="trend"
                ref={mapRef}
                document={trendDocument}
                people={trendDocument.people}
                relations={trendDocument.relations}
                positions={positions}
                mode="graph"
                settings={{ ...settings, showLabels: true, showEdgeLabels: false }}
                selectedId={null}
                selectedRelation={null}
                placement={false}
                canvasRef={canvasRef}
                searchInputRef={searchInputRef}
                background={background}
                dark={dark}
                onSelect={() => undefined}
                onSelectRelation={() => undefined}
                onPlace={() => undefined}
                onToggleLabels={() => undefined}
                onToggleLegend={() => patchSettings({ showLegend: !settings.showLegend })}
                onTogglePlacement={() => undefined}
                linking={false}
                onToggleLinking={() => undefined}
                onConnect={() => undefined}
                onToggleMode={() => setView("galaxy")}
                onHideSelected={() => undefined}
                onZoomChange={(value) => setZoomPercent(Math.round(value * 100))}
              />
            ) : null}

            {view === "graph" ? (
              <MapView
                key={view}
                ref={mapRef}
                document={mapDocument}
                people={mapDocument.people}
                relations={mapDocument.relations}
                positions={positions}
                mode="graph"
                settings={settings}
                selectedId={selectedId}
                selectedRelation={selectedRelation}
                placement={placement}
                canvasRef={canvasRef}
                searchInputRef={searchInputRef}
                background={background}
                dark={dark}
                onSelect={selectPerson}
                onSelectRelation={(relation) => {
                  setSelectedRelation(relation);
                  setSelectedId(null);
                  if (relation) setSheetTab("details");
                }}
                onPlace={(id, position) => setManualPositions((previous) => ({ ...previous, [id]: position }))}
                onToggleLabels={() => patchSettings({ showLabels: !settings.showLabels })}
                onToggleLegend={() => patchSettings({ showLegend: !settings.showLegend })}
                onTogglePlacement={() => setPlacement((value) => !value)}
                linking={linking}
                onToggleLinking={() => setLinking((value) => !value)}
                onConnect={connect}
                onToggleMode={() => setView("galaxy")}
                onHideSelected={() => selectedId && hidePerson(selectedId)}
                onZoomChange={(value) => setZoomPercent(Math.round(value * 100))}
              />
            ) : null}

            {view === "galaxy" ? (
              <Graph3D
                ref={graphRef}
                document={mapDocument}
                positions={positions}
                settings={settings}
                selectedId={selectedId}
                onSelect={selectPerson}
              />
            ) : null}

            {view === "matrix" ? (
              <MatrixView document={{ ...document, people: limited.people, relations: limited.relations }} />
            ) : null}
            {view === "table" ? (
              <TableView
                document={{ ...document, people: limited.people, relations: limited.relations }}
                positions={positions}
                selectedId={selectedId}
              />
            ) : null}
            {view === "tree" ? (
              <TreeView document={{ ...document, people: limited.people, relations: limited.relations }} />
            ) : null}

            {/* Le retour a la toile se fait par le selecteur de vues, juste au-dessus :
                un second bouton ici serait le meme controle deux fois, et deux
                controles identiques dans un ecran dense sont du bruit. */}
            {view === "trend" ? (
              <div className="rounded-xl border border-border bg-card p-3">
                <h2 className="text-sm font-semibold">{t("cartographie.trendsTitle")}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">{t("cartographie.trendsHint")}</p>
                <div className="mt-3">
                  <TrendsPanel trends={trends} />
                </div>
              </div>
            ) : null}

            {view === "table" || view === "tree" || view === "matrix" ? (
              <p className="text-xs text-muted-foreground">{t("cartographie.canvasMissing")}</p>
            ) : null}

            {/* Les sorties vivent sous la carte, pas au-dessus : elles portent sur ce
                qu'on regarde, et les mettre en tete repoussait la carte hors de l'ecran
                d'un telephone. */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted-foreground">{t("cartographie.exportGroup")}</span>
              <button
                type="button"
                onClick={() => void exportImage("image/png")}
                title={t("cartographie.exportPngHint")}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-sm text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                PNG
              </button>
              <button
                type="button"
                onClick={() => void exportImage("image/jpeg")}
                title={t("cartographie.exportJpegHint")}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-sm text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                JPEG
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                title={t("cartographie.exportPrintHint")}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-sm text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                PDF
              </button>
            </div>

            {manualPositions && Object.keys(manualPositions).length > 0 ? (
              <button
                type="button"
                onClick={() => setManualPositions({})}
                title={t("cartographie.placementResetHint")}
                className="self-start rounded-md border border-border px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                {t("cartographie.placementReset")}
              </button>
            ) : null}
          </section>

          <aside className="hidden h-full min-h-0 lg:flex lg:flex-col lg:overflow-hidden">
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card">
              <div
                role="tablist"
                aria-label={t("cartographie.panelsTitle")}
                className="flex shrink-0 gap-0.5 overflow-x-auto border-b border-border p-1"
              >
                {SHEET_TABS.map((entry) => (
                  <button
                    key={entry.id}
                    id={`cartographie-sheet-tab-${entry.id}`}
                    role="tab"
                    type="button"
                    aria-selected={sheetTab === entry.id}
                    aria-controls="cartographie-sheet-panel"
                    aria-label={t(entry.labelKey)}
                    onClick={() => setSheetTab(entry.id)}
                    title={t(entry.labelKey)}
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                      sheetTab === entry.id
                        ? "bg-primary/10 text-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    <entry.icon className="h-4 w-4" aria-hidden="true" />
                  </button>
                ))}
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-3">
                <h2 className="mb-2 text-sm font-semibold" id="cartographie-sheet-heading">
                  {t(SHEET_TABS.find((entry) => entry.id === sheetTab)?.labelKey ?? "cartographie.panelsTitle")}
                </h2>
                <div
                  id="cartographie-sheet-panel"
                  role="tabpanel"
                  aria-labelledby={`cartographie-sheet-tab-${sheetTab}`}
                  aria-describedby="cartographie-sheet-heading"
                >
                {sheetTab === "details" ? (
                  <DetailsCard
                    person={selectedPerson}
                    relation={selectedRelation}
                    people={limited.people}
                    onSelect={selectPerson}
                    groupLabel={selectedGroupLabel}
                    links={selectedLinks}
                    onCenter={() => selectedId && mapRef.current?.center(selectedId)}
                    onHide={() => selectedId && hidePerson(selectedId)}
                    onConnect={connectFromSelection}
                onEdit={() => setTab("edit")}
                    onEditRelation={() => setTab("edit")}
                    onClose={() => {
                      setSelectedId(null);
                      setSelectedRelation(null);
                    }}
                  />
                ) : null}

                {sheetTab === "settings" ? (
                  <div className="flex flex-col gap-3">
                    <SliderField
                      id="cartographie-node-size"
                      label={t("cartographie.settingsNodeSize")}
                      value={settings.nodeSize}
                      min={SLIDER_BOUNDS.nodeSize.min}
                      max={SLIDER_BOUNDS.nodeSize.max}
                      step={SLIDER_BOUNDS.nodeSize.step}
                      suffix=" px"
                      hint={t("cartographie.settingsNodeSizeHint")}
                      onChange={(value) => patchSettings({ nodeSize: value })}
                    />
                    <SliderField
                      id="cartographie-edge-thickness"
                      label={t("cartographie.settingsEdgeThickness")}
                      value={settings.edgeThickness}
                      min={SLIDER_BOUNDS.edgeThickness.min}
                      max={SLIDER_BOUNDS.edgeThickness.max}
                      step={SLIDER_BOUNDS.edgeThickness.step}
                      hint={t("cartographie.settingsEdgeThicknessHint")}
                      onChange={(value) => patchSettings({ edgeThickness: value })}
                    />
                    <SliderField
                      id="cartographie-spacing"
                      label={t("cartographie.settingsSpacing")}
                      value={settings.spacing}
                      min={SLIDER_BOUNDS.spacing.min}
                      max={SLIDER_BOUNDS.spacing.max}
                      step={SLIDER_BOUNDS.spacing.step}
                      suffix=" px"
                      hint={t("cartographie.settingsSpacingHint")}
                      onChange={(value) => patchSettings({ spacing: value })}
                    />
                    <SliderField
                      id="cartographie-limit"
                      label={t("cartographie.settingsLimit")}
                      value={settings.displayLimit}
                      min={SLIDER_BOUNDS.displayLimit.min}
                      max={SLIDER_BOUNDS.displayLimit.max}
                      step={SLIDER_BOUNDS.displayLimit.step}
                      hint={t("cartographie.settingsLimitHint")}
                      onChange={(value) => patchSettings({ displayLimit: value })}
                    />
                    <div className="grid grid-cols-1 gap-1.5">
                      <ToggleField
                        label={t("cartographie.settingsAutoRotate")}
                        checked={settings.autoRotate}
                        hint={t("cartographie.settingsAutoRotateHint")}
                        onChange={(checked) => patchSettings({ autoRotate: checked })}
                      />
                      <ToggleField
                        label={t("cartographie.settingsLabels")}
                        checked={settings.showLabels}
                        hint={t("cartographie.settingsLabelsHint")}
                        onChange={(checked) => patchSettings({ showLabels: checked })}
                      />
                      <ToggleField
                        label={t("cartographie.settingsEdgeLabels")}
                        checked={settings.showEdgeLabels}
                        hint={t("cartographie.settingsEdgeLabelsHint")}
                        onChange={(checked) => patchSettings({ showEdgeLabels: checked })}
                      />
                      <ToggleField
                        label={t("cartographie.settingsLegend")}
                        checked={settings.showLegend}
                        hint={t("cartographie.settingsLegendHint")}
                        onChange={(checked) => patchSettings({ showLegend: checked })}
                      />
                      <AggregateToggle
                        checked={settings.aggregate}
                        hint={t("cartographie.settingsAggregateHint")}
                        onChange={(checked) => patchSettings({ aggregate: checked })}
                      />
                    </div>
                  </div>
                ) : null}

                {sheetTab === "filters" ? (
                  <FiltersPanel
                    document={document}
                    kinds={kinds}
                    hiddenKinds={filters.hiddenKinds}
                    hiddenPeople={effectiveFilters.hiddenPeople}
                    groupHidden={hiddenGroups}
                    onToggleKind={toggleKind}
                    onToggleGroup={toggleGroup}
                    onFocusGroup={(id) => setFilters((previous) => ({ ...previous, group: id }))}
                    onRestoreAll={restoreFilters}
                  />
                ) : null}

                {sheetTab === "legend" ? <LegendList document={document} /> : null}
                {sheetTab === "help" ? <HelpList /> : null}
                </div>
              </div>
            </div>
          </aside>

          {/* Feuille basse mobile : meme contenu, une section a la fois. */}
          <div
            className={`${
              sheetOpen ? "fixed inset-x-0 bottom-0 z-40 max-h-[72vh]" : "hidden"
            } overflow-y-auto rounded-t-2xl border border-border bg-card shadow-2xl lg:hidden`}
            role="dialog"
            aria-modal="false"
            aria-label={t("cartographie.panelsTitle")}
          >
            <div className="sticky top-0 z-10 flex items-center gap-1 border-b border-border bg-card/95 px-2 py-1.5 backdrop-blur">
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                title={t("cartographie.panelsClose")}
                aria-label={t("cartographie.panelsClose")}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto" role="tablist" aria-label={t("cartographie.panelsTitle")}>
                {SHEET_TABS.map((entry) => (
                  <button
                    key={entry.id}
                    role="tab"
                    type="button"
                    aria-selected={sheetTab === entry.id}
                    onClick={() => setSheetTab(entry.id)}
                    title={t(entry.labelKey)}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                      sheetTab === entry.id
                        ? "bg-primary/10 font-medium text-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    <entry.icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {t(entry.labelKey)}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3">
              {sheetTab === "details" ? (
                <DetailsCard
                  person={selectedPerson}
                  relation={selectedRelation}
                  people={limited.people}
                  onSelect={selectPerson}
                  groupLabel={selectedGroupLabel}
                  links={selectedLinks}
                  onCenter={() => selectedId && mapRef.current?.center(selectedId)}
                  onHide={() => selectedId && hidePerson(selectedId)}
                  onEdit={() => {
                    setTab("edit");
                    setSheetOpen(false);
                  }}
                  onEditRelation={() => {
                    setTab("edit");
                    setSheetOpen(false);
                  }}
                  onClose={() => {
                    setSelectedId(null);
                    setSelectedRelation(null);
                  }}
                />
              ) : null}

              {sheetTab === "settings" ? (
                <div className="flex flex-col gap-3">
                  <SliderField
                    id="cartographie-node-size-m"
                    label={t("cartographie.settingsNodeSize")}
                    value={settings.nodeSize}
                    min={SLIDER_BOUNDS.nodeSize.min}
                    max={SLIDER_BOUNDS.nodeSize.max}
                    step={SLIDER_BOUNDS.nodeSize.step}
                    suffix=" px"
                    hint={t("cartographie.settingsNodeSizeHint")}
                    onChange={(value) => patchSettings({ nodeSize: value })}
                  />
                  <SliderField
                    id="cartographie-edge-thickness-m"
                    label={t("cartographie.settingsEdgeThickness")}
                    value={settings.edgeThickness}
                    min={SLIDER_BOUNDS.edgeThickness.min}
                    max={SLIDER_BOUNDS.edgeThickness.max}
                    step={SLIDER_BOUNDS.edgeThickness.step}
                    hint={t("cartographie.settingsEdgeThicknessHint")}
                    onChange={(value) => patchSettings({ edgeThickness: value })}
                  />
                  <SliderField
                    id="cartographie-spacing-m"
                    label={t("cartographie.settingsSpacing")}
                    value={settings.spacing}
                    min={SLIDER_BOUNDS.spacing.min}
                    max={SLIDER_BOUNDS.spacing.max}
                    step={SLIDER_BOUNDS.spacing.step}
                    suffix=" px"
                    hint={t("cartographie.settingsSpacingHint")}
                    onChange={(value) => patchSettings({ spacing: value })}
                  />
                  <SliderField
                    id="cartographie-limit-m"
                    label={t("cartographie.settingsLimit")}
                    value={settings.displayLimit}
                    min={SLIDER_BOUNDS.displayLimit.min}
                    max={SLIDER_BOUNDS.displayLimit.max}
                    step={SLIDER_BOUNDS.displayLimit.step}
                    hint={t("cartographie.settingsLimitHint")}
                    onChange={(value) => patchSettings({ displayLimit: value })}
                  />
                  <ToggleField
                    label={t("cartographie.settingsAutoRotate")}
                    checked={settings.autoRotate}
                    hint={t("cartographie.settingsAutoRotateHint")}
                    onChange={(checked) => patchSettings({ autoRotate: checked })}
                  />
                  <ToggleField
                    label={t("cartographie.settingsEdgeLabels")}
                    checked={settings.showEdgeLabels}
                    hint={t("cartographie.settingsEdgeLabelsHint")}
                    onChange={(checked) => patchSettings({ showEdgeLabels: checked })}
                  />
                  <AggregateToggle
                    checked={settings.aggregate}
                    hint={t("cartographie.settingsAggregateHint")}
                    onChange={(checked) => patchSettings({ aggregate: checked })}
                  />
                </div>
              ) : null}

              {sheetTab === "filters" ? (
                <FiltersPanel
                  document={document}
                  kinds={kinds}
                  hiddenKinds={filters.hiddenKinds}
                  hiddenPeople={effectiveFilters.hiddenPeople}
                  groupHidden={hiddenGroups}
                  onToggleKind={toggleKind}
                  onToggleGroup={toggleGroup}
                  onFocusGroup={(id) => setFilters((previous) => ({ ...previous, group: id }))}
                  onRestoreAll={restoreFilters}
                />
              ) : null}

              {sheetTab === "legend" ? <LegendList document={document} /> : null}
              {sheetTab === "help" ? <HelpList /> : null}
            </div>
          </div>
        </div>
      ) : null}

      {tab === "import" ? (
        <section className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-semibold">{t("cartographie.importTitle")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("cartographie.importHint")}</p>
            <p className="mt-2 rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-xs text-muted-foreground">
              {t("cartographie.importPrivacy")}
            </p>

            <label
              className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-border px-4 py-6 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
              title={t("cartographie.importFileHint")}
            >
              <Upload className="h-5 w-5" aria-hidden="true" />
              <span>{t("cartographie.importFile")}</span>
              <input
                type="file"
                accept=".json,.yaml,.yml,.csv,application/json,text/csv,text/yaml"
                className="sr-only"
                onChange={(event) => void handleFile(event.target.files?.[0])}
              />
            </label>

            <label className="mt-4 flex flex-col gap-1 text-sm" htmlFor="cartographie-paste">
              <span className="font-medium">{t("cartographie.importPasteLabel")}</span>
              <textarea
                id="cartographie-paste"
                value={importText}
                onChange={(event) => setImportText(event.target.value)}
                placeholder={t("cartographie.importPastePlaceholder")}
                title={t("cartographie.importPasteHint")}
                className="min-h-[180px] w-full rounded-md border border-border bg-background p-3 font-mono text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              />
            </label>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => analysis(importText)}
                title={t("cartographie.importAnalyzeHint")}
                className="inline-flex items-center gap-1.5 rounded-md border border-primary bg-primary/10 px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                {t("cartographie.importAnalyze")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft(SAMPLE_DOCUMENT);
                  setImportProblems([]);
                  setImportedName(null);
                  setImportText("");
                  setFilters(EMPTY_FILTERS);
                  setHiddenGroups([]);
                  setManualPositions({});
                }}
                title={t("cartographie.sampleHint")}
                className="rounded-md border border-border bg-card px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                {t("cartographie.sampleButton")}
              </button>
              <button
                type="button"
                onClick={clearDocument}
                title={t("cartographie.clearHint")}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-sm text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                {t("cartographie.clearButton")}
              </button>
            </div>

            {importProblems.length > 0 ? (
              <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
                <h3 className="text-sm font-semibold">{t("cartographie.problemsTitle")}</h3>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">
                  {importProblems.slice(0, 12).map((problem) => (
                    <li key={problem}>{problem}</li>
                  ))}
                </ul>
                {importProblems.length > 12 ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("cartographie.problemsMore", { count: importProblems.length - 12 })}
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">{t("cartographie.problemsNone")}</p>
            )}
          </div>
        </section>
      ) : null}

      {tab === "edit" ? (
        <section className="flex flex-col gap-4">
          <EditorPanels draft={draft} onChange={(next) => {
            setDraft(next);
            setManualPositions({});
          }} />
        </section>
      ) : null}

      {tab === "source" ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold">{t("cartographie.sourceTitle")}</h2>
          <p className="text-sm text-muted-foreground">{t("cartographie.sourceHint")}</p>
          <textarea
            readOnly
            value={serializeDocument(document, "json")}
            title={t("cartographie.sourceHint")}
            className="min-h-[320px] w-full rounded-md border border-border bg-background p-3 font-mono text-xs text-foreground"
          />
          <div className="flex flex-wrap gap-2">
            {(["json", "yaml", "csv"] as const).map((format) => (
              <button
                key={format}
                type="button"
                onClick={() => exportText(format)}
                title={t("cartographie.exportHint", { format: format.toUpperCase() })}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {format.toUpperCase()}
              </button>
            ))}
          </div>
        </section>
      ) : null}
      </div>
    </div>
  );
}
