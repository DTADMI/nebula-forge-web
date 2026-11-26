"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Download, FileText, Network, Printer, Table2, Trash2, Upload, Waypoints } from "lucide-react";

import { CanvasGraph } from "@/components/cartographie/canvas-graph";
import { EditorPanels } from "@/components/cartographie/editor-panels";
import { TableView, TreeView } from "@/components/cartographie/table-tree-views";
import { useI18n } from "@/lib/i18n";
import {
  downloadBlob,
  downloadText,
  renderImageBlob,
  safeFilename,
  type RenderImageOptions,
} from "@/lib/cartographie/export";
import { forceLayout, treeLayout, type Positions } from "@/lib/cartographie/layout";
import { parseCartographie, serializeDocument, toDraft } from "@/lib/cartographie/parse";
import { edgePairs } from "@/lib/cartographie/render";
import {
  SAMPLE_DOCUMENT,
  emptyDocument,
  resolveDocument,
  type CartographieDocumentInput,
} from "@/lib/cartographie/schema";

type ViewMode = "graph" | "galaxy" | "tree" | "table";
type Tab = "views" | "import" | "edit" | "source";

const VIEWS: Array<{ id: ViewMode; icon: typeof Network; labelKey: string }> = [
  { id: "graph", icon: Network, labelKey: "cartographie.viewGraph" },
  { id: "galaxy", icon: Waypoints, labelKey: "cartographie.viewGalaxy" },
  { id: "tree", icon: FileText, labelKey: "cartographie.viewTree" },
  { id: "table", icon: Table2, labelKey: "cartographie.viewTable" },
];

export function CartographieClient() {
  const { t } = useI18n();
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const background = dark ? "#0b1220" : "#ffffff";

  const [draft, setDraft] = useState<CartographieDocumentInput>(SAMPLE_DOCUMENT);
  const [tab, setTab] = useState<Tab>("views");
  const [view, setView] = useState<ViewMode>("graph");
  const [showLabels, setShowLabels] = useState(true);
  const [showLegend, setShowLegend] = useState(true);
  const [importText, setImportText] = useState("");
  const [importProblems, setImportProblems] = useState<string[]>([]);
  const [importedName, setImportedName] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const resolved = useMemo(() => resolveDocument(draft), [draft]);
  const document = resolved.document;

  const ids = useMemo(() => document.people.map((person) => person.id), [document.people]);
  const edges = useMemo(() => edgePairs(document), [document]);

  const positions = useMemo<Positions>(() => {
    if (view === "tree") return treeLayout(ids, edges, document.root);
    if (view === "galaxy") return forceLayout(ids, edges, 3, { seed: 7 });
    return forceLayout(ids, edges, 2, { seed: 7 });
  }, [view, ids, edges, document.root]);

  const analyse = useCallback(
    (text: string, filename?: string) => {
      const result = parseCartographie(text, filename);
      setImportProblems(result.problems);
      if (result.document.people.length > 0) {
        setDraft(toDraft(result.document));
        setImportedName(filename ?? null);
        setTab("edit");
      }
    },
    []
  );

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      const text = await file.text();
      setImportText(text);
      analyse(text, file.name);
    },
    [analyse]
  );

  const baseName = safeFilename(document.title || importedName || "", "cartographie");

  const exportImage = useCallback(
    async (mime: "image/png" | "image/jpeg") => {
      const exportPositions =
        view === "tree"
          ? forceLayout(ids, edges, 2, { seed: 7 })
          : positions;
      const options: RenderImageOptions = {
        positions: exportPositions,
        showLabels,
        showLegend,
        background,
        dark,
        rotation: view === "galaxy" ? { x: 0.35, y: 0.6 } : { x: 0, y: 0 },
      };
      const blob = await renderImageBlob(document, options, mime);
      if (!blob) {
        setExportNotice(t("cartographie.exportFailed"));
        return;
      }
      const extension = mime === "image/png" ? "png" : "jpg";
      downloadBlob(`${baseName}.${extension}`, blob);
      setExportNotice(t("cartographie.exportDone", { file: `${baseName}.${extension}` }));
    },
    [baseName, background, dark, document, edges, ids, positions, showLabels, showLegend, t, view]
  );

  const exportText = useCallback(
    (format: "json" | "yaml" | "csv") => {
      const mime = format === "json" ? "application/json" : format === "yaml" ? "application/yaml" : "text/csv";
      downloadText(`${baseName}.${format}`, serializeDocument(document, format), mime);
      setExportNotice(t("cartographie.exportDone", { file: `${baseName}.${format}` }));
    },
    [baseName, document, t]
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("cartographie.title")}</h1>
        <p className="mt-3 text-base text-muted-foreground sm:text-lg">{t("cartographie.subtitle")}</p>
      </header>

      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={t("cartographie.tabsLabel")}>
        {([
          { id: "views" as Tab, label: t("cartographie.tabViews") },
          { id: "import" as Tab, label: t("cartographie.tabImport") },
          { id: "edit" as Tab, label: t("cartographie.tabEdit") },
          { id: "source" as Tab, label: t("cartographie.tabSource") },
        ]).map((entry) => (
          <button
            key={entry.id}
            role="tab"
            type="button"
            aria-selected={tab === entry.id}
            onClick={() => setTab(entry.id)}
            title={entry.label}
            className={`rounded-md border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
              tab === entry.id
                ? "border-primary bg-primary/10 font-medium text-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      {tab === "views" ? (
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t("cartographie.viewsLabel")}>
            {VIEWS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                aria-pressed={view === entry.id}
                onClick={() => setView(entry.id)}
                title={t(entry.labelKey)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  view === entry.id
                    ? "border-primary bg-primary/10 font-medium text-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <entry.icon className="h-4 w-4" aria-hidden="true" />
                {t(entry.labelKey)}
              </button>
            ))}
            <div className="ml-auto flex flex-wrap items-center gap-1.5">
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
          </div>

          {exportNotice ? (
            <p role="status" className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
              {exportNotice}
            </p>
          ) : null}

          {view === "graph" || view === "galaxy" ? (
            <CanvasGraph
              key={view}
              document={document}
              positions={positions}
              mode={view}
              showLabels={showLabels}
              onToggleLabels={() => setShowLabels((value) => !value)}
              showLegend={showLegend}
              onToggleLegend={() => setShowLegend((value) => !value)}
              canvasRef={canvasRef}
              background={background}
              dark={dark}
            />
          ) : null}

          {view === "table" ? <TableView document={document} /> : null}
          {view === "tree" ? <TreeView document={document} /> : null}

          {document.legend.entries.length > 0 && view !== "graph" && view !== "galaxy" ? (
            <section aria-labelledby="cartographie-page-legend" className="rounded-xl border border-border bg-card p-4">
              <h2 id="cartographie-page-legend" className="text-sm font-semibold">
                {t("cartographie.legendCardTitle")}
              </h2>
              <ul className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                {document.legend.entries.map((entry) => (
                  <li key={entry.id} className="inline-flex items-center gap-2">
                    <span aria-hidden="true" className="inline-block h-1.5 w-6 rounded-full" style={{ backgroundColor: entry.color }} />
                    {entry.label}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <p className="text-xs text-muted-foreground">{t("cartographie.keyboardHint")}</p>
        </section>
      ) : null}

      {tab === "import" ? (
        <section className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-semibold">{t("cartographie.importTitle")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("cartographie.importHint")}</p>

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
                onClick={() => analyse(importText)}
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
                }}
                title={t("cartographie.sampleHint")}
                className="rounded-md border border-border bg-card px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                {t("cartographie.sampleButton")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft(emptyDocument());
                  setImportProblems([]);
                  setImportedName(null);
                }}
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
          <EditorPanels draft={draft} onChange={setDraft} />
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
  );
}
