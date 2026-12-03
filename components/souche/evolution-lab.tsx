"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ChartCanvas } from "@/components/souche/chart-canvas";
import { PAIR_BUDGET, budgetOf } from "@/lib/souche/budget";
import { planBatch } from "@/lib/souche/batch";
import { sanitizeConfig } from "@/lib/souche/sanitize";

const PAIR_BUDGET_LITERAL = PAIR_BUDGET.toLocaleString("fr-CA");
import { dataUrlToBlob, downloadBlob } from "@/lib/download";
import { useI18n } from "@/lib/i18n";
import { localizeCharts } from "@/lib/souche/localize";
import { soucheTranslator } from "@/lib/souche/labels";
import {
  CHART_COLORS,
  PRESETS,
  chartsForRun,
  createDefaultFitnessCache,
  createSimulation,
  phenotypeOf,
  scatterOf,
  stepGeneration,
  type SoucheConfig,
  type SimulationState,
} from "@/lib/souche/engine";

import {
  availableModes,
  stageBlobs,
  type StageDisplay,
  type StageDisplayMode,
} from "@/lib/souche/stage-display";

const EvolutionStage = dynamic(
  () => import("@/components/souche/evolution-stage").then((mod) => mod.EvolutionStage),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] items-center justify-center rounded-xl border border-border bg-card sm:h-[420px]">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
      </div>
    ),
  },
);

const HISTORY_VARIABLES = {
  meanPhenotype: {
    key: "souche.lab.varMean",
    get: (stats: SimulationState["history"][number]) => stats.meanPhenotype,
  },
  variancePhenotype: {
    key: "souche.lab.varVariance",
    get: (stats: SimulationState["history"][number]) => stats.variancePhenotype,
  },
  expectedHeterozygosity: {
    key: "souche.lab.varExpected",
    get: (stats: SimulationState["history"][number]) => stats.expectedHeterozygosity,
  },
  observedHeterozygosity: {
    key: "souche.lab.varObserved",
    get: (stats: SimulationState["history"][number]) => stats.observedHeterozygosity,
  },
  fst: {
    key: "souche.lab.varFst",
    get: (stats: SimulationState["history"][number]) => stats.fst,
  },
  fixations: {
    key: "souche.lab.varFixations",
    get: (stats: SimulationState["history"][number]) => stats.fixations,
  },
} as const;

type HistoryVariable = keyof typeof HISTORY_VARIABLES;

/**
 * Etat de l'interface pour les mecanismes avances, separe de `SoucheConfig`.
 *
 * L'interface garde un nombre la ou le moteur accepte `undefined` ou un tableau.
 * `advancedFrom` lit un preset, parce que quatre presets declarent deja un de ces
 * mecanismes (mouvant : derive ; espace : grille ; speciation : epistasis ;
 * liaison : chromosomes) : sans cette lecture, un clic sur « Appliquer » les
 * effacerait en silence, et le preset ne montrerait plus ce qu'il demontre.
 */
interface AdvancedUi {
  dominance: number;
  dominancePerLocus: boolean;
  dominanceLoci: number[];
  drift: number;
  amplitude: number;
  period: number;
  space: boolean;
  columns: number;
  falloff: number;
  barrierColumn: number;
  linkage: boolean;
  recombination: number;
  epistasis: boolean;
  epistasisA: number;
  epistasisB: number;
  epistasisPenalty: number;
}

function advancedFrom(config: SoucheConfig): AdvancedUi {
  const rule = config.epistasis?.[0];
  return {
    dominance: typeof config.dominance === "number" ? config.dominance : 0,
    dominancePerLocus: Array.isArray(config.dominance),
    dominanceLoci: Array.isArray(config.dominance) ? config.dominance : [],
    drift: config.optimumDrift ?? 0,
    amplitude: config.optimumAmplitude ?? 0,
    period: config.optimumPeriod ?? 40,
    space: config.space !== undefined,
    columns: config.space?.columns ?? Math.min(2, Math.max(1, config.demes)),
    falloff: config.space?.falloff ?? 12,
    barrierColumn: config.space?.barrierColumn ?? 0,
    linkage: config.linkage !== undefined,
    recombination: config.linkage?.recombinationRate ?? 0.5,
    epistasis: rule !== undefined,
    epistasisA: rule?.a ?? 0,
    epistasisB: rule?.b ?? 1,
    epistasisPenalty: rule?.penalty ?? 0.2,
  };
}

function prewarm(config: SoucheConfig, generations = 18): SimulationState {
  const cache = createDefaultFitnessCache();
  let state = createSimulation(config);
  for (let index = 0; index < generations; index += 1) {
    state = stepGeneration(state, { cache });
  }
  return state;
}

function NumberField({
  label,
  value,
  min,
  max,
  step,
  hint,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        title={hint}
        onChange={(event) => onChange(Number(event.target.value))}
        className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground"
      />
    </label>
  );
}

export function EvolutionLab() {
  const { t, locale: activeLocale } = useI18n();
  const locale = activeLocale === "en" ? "en" : "fr";
  const [presetId, setPresetId] = useState(PRESETS[1]?.id ?? "selection");
  const [config, setConfig] = useState<SoucheConfig>(() => ({ ...(PRESETS[1]?.config ?? PRESETS[0]!.config) }));
  const [state, setState] = useState<SimulationState>(() => prewarm(PRESETS[1]?.config ?? PRESETS[0]!.config));
  const [running, setRunning] = useState(false);
  /**
   * Vitesse de simulation : un multiplicateur de la cadence, pas un raccourci sur le pas.
   * Le pas reste identique (donc la biologie est la meme) ; seule la frequence change.
   * C'est la difference entre « voir plus vite » et « simuler autrement ».
   */
  const [speed, setSpeed] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [advanced, setAdvanced] = useState<AdvancedUi>(() =>
    advancedFrom(PRESETS[1]?.config ?? PRESETS[0]!.config),
  );
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  /** Un reglage ramene dans ses bornes se dit : sinon la personne croit simuler ce qu'elle a tape. */
  const [configNotice, setConfigNotice] = useState<string | null>(null);
  /** Avancee par lot en cours : progres annonce, et arret possible. */
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(null);
  const batchRef = useRef<{ cancel: boolean } | null>(null);
  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const [displayMode, setDisplayMode] = useState<StageDisplayMode>("all");
  const [displayDeme, setDisplayDeme] = useState<number | null>(null);
  const [scatterX, setScatterX] = useState<HistoryVariable>("meanPhenotype");
  const [scatterY, setScatterY] = useState<HistoryVariable>("variancePhenotype");
  const [visibleCharts, setVisibleCharts] = useState<string[]>([
    "phenotype",
    "variance",
    "heterozygosity",
    "frequencies",
    "scatter",
  ]);
  const cacheRef = useRef(createDefaultFitnessCache());
  /** Budget de calcul : au-dela, on degrade l'affichage et la cadence, on ne refuse rien. */
  const budget = useMemo(
    () => budgetOf(config),
    [config.demes, config.individualsPerDeme],
  );

  const advance = useCallback(() => {
    setState((previous) => {
      if (previous.generation >= previous.config.generations) return previous;
      return stepGeneration(previous, { cache: cacheRef.current });
    });
  }, []);

  useEffect(() => {
    if (!running) return;
    // Cadence issue du budget : un pas coute en individus x sous-populations, donc
    // au-dela du budget on ralentit la boucle au lieu de figer la page.
    // Plancher a 16 ms : au-dela de 4x la cadence du budget, on saturerait le fil
    // principal et l'ecran mentirait sur sa propre fluidite.
    const period = Math.max(16, Math.round(budget.cadenceMs / speed));
    const timer = window.setInterval(advance, period);
    return () => window.clearInterval(timer);
  }, [budget.cadenceMs, running, advance, speed]);

  const patch = useCallback((changes: Partial<AdvancedUi>) => {
    setAdvanced((current) => ({ ...current, ...changes }));
  }, []);

  const buildConfig = useCallback(
    (base: SoucheConfig): SoucheConfig => {
      const columns = Math.min(
        Math.max(1, Math.round(advanced.columns)),
        Math.max(1, base.demes),
      );
      const barrier =
        advanced.space && Math.round(advanced.barrierColumn) >= 1 && columns > 1
          ? Math.min(Math.round(advanced.barrierColumn), columns - 1)
          : undefined;
      return {
        ...base,
        dominance: advanced.dominancePerLocus
          ? advanced.dominanceLoci.slice(0, base.loci).some((value) => value !== 0)
            ? Array.from({ length: base.loci }, (_, locus) => advanced.dominanceLoci[locus] ?? 0)
            : undefined
          : advanced.dominance === 0
            ? undefined
            : advanced.dominance,
        linkage: advanced.linkage
          ? {
              chromosomes: Array.from({ length: base.loci }, (_, index) =>
                index < Math.ceil(base.loci / 2) ? 0 : 1,
              ),
              recombinationRate: advanced.recombination,
            }
          : undefined,
        epistasis: advanced.epistasis
          ? [
              {
                a: Math.min(advanced.epistasisA, base.loci - 1),
                b: Math.min(advanced.epistasisB, base.loci - 1),
                penalty: advanced.epistasisPenalty,
              },
            ]
          : undefined,
        optimumDrift: advanced.drift === 0 ? undefined : advanced.drift,
        optimumAmplitude: advanced.amplitude === 0 ? undefined : advanced.amplitude,
        optimumPeriod:
          advanced.amplitude === 0 ? undefined : Math.max(2, Math.round(advanced.period)),
        space:
          advanced.space && base.demes > 1
            ? {
                columns,
                falloff: Math.min(100, Math.max(0.1, advanced.falloff)),
                ...(barrier === undefined ? {} : { barrierColumn: barrier }),
              }
            : undefined,
      };
    },
    [advanced],
  );

  /**
   * Avancer de plusieurs generations SANS figer la page.
   *
   * Mesure du 2026-12-01 : au pire cas du formulaire (12 x 600), un pas coute
   * 14,59 ms, donc dix pas dans une seule tache font environ 145 ms sans peinture
   * ni reponse. Ici l'avancee est decoupee en taches bornees (`planBatch`), le
   * progres est annonce, et l'arret est possible entre deux taches.
   */
  const advanceBy = useCallback(
    (count: number) => {
      if (batchRef.current) return;
      setRunning(false);
      const plan = planBatch(count, budget.pairs);
      const total = Math.min(count, Math.max(0, state.config.generations - state.generation));
      if (total === 0) return;
      const control = { cancel: false };
      batchRef.current = control;

      // L'etat vit dans une variable locale pendant le lot : aucun effet de bord
      // dans un updater React, donc un comptage honnete meme en mode strict.
      let live = state;
      let done = 0;
      setBatchProgress({ done: 0, total });

      const tick = () => {
        if (control.cancel) {
          batchRef.current = null;
          setBatchProgress(null);
          return;
        }
        for (let index = 0; index < plan.chunk && done < total; index += 1) {
          if (live.generation >= live.config.generations) break;
          live = stepGeneration(live, { cache: cacheRef.current });
          done += 1;
        }
        setState(live);
        setBatchProgress(done >= total ? null : { done, total });
        if (done >= total) {
          batchRef.current = null;
          return;
        }
        window.setTimeout(tick, 0);
      };
      window.setTimeout(tick, 0);
    },
    [budget.pairs, state],
  );

  const cancelBatch = useCallback(() => {
    if (batchRef.current) batchRef.current.cancel = true;
  }, []);

  const restart = useCallback(
    (next: SoucheConfig) => {
      // Un lot en cours ecraserait la nouvelle configuration : on l'arrete.
      if (batchRef.current) batchRef.current.cancel = true;
      // Aucune valeur tapee ne casse la page : elle est ramenee dans ses bornes, et
      // l'ajustement est annonce avec le libelle du champ.
      const { config: safe, adjustments } = sanitizeConfig(next);
      setRunning(false);
      setSelectedId(null);
      cacheRef.current = createDefaultFitnessCache();
      setConfig(safe);
      setState(prewarm(safe));
      setConfigNotice(
        adjustments.length === 0
          ? null
          : t("souche.lab.configAdjusted", {
              details: adjustments
                .map(
                  (one) =>
                    `${t(one.key)} : ${Number.isNaN(one.from) ? "?" : one.from} vers ${one.to}`,
                )
                .join(" ; "),
            }),
      );
    },
    [t],
  );

  const apply = useCallback(
    (next: SoucheConfig) => restart(buildConfig(next)),
    [buildConfig, restart],
  );

  const choosePreset = (id: string) => {
    const preset = PRESETS.find((entry) => entry.id === id);
    if (!preset) return;
    setPresetId(id);
    setAdvanced(advancedFrom(preset.config));
    restart({ ...preset.config });
  };

  const allCharts = useMemo(() => {
    const base = chartsForRun(state).filter((chart) => chart.id !== "scatter");
    const xVariable = HISTORY_VARIABLES[scatterX];
    const yVariable = HISTORY_VARIABLES[scatterY];
    const points = state.history.map((stats) => ({
      x: xVariable.get(stats),
      y: yVariable.get(stats),
    }));
    const scatter = scatterOf(
      "scatter",
      t("souche.lab.scatterTitle", { x: t(xVariable.key), y: t(yVariable.key) }),
      t(xVariable.key),
      t(yVariable.key),
      points,
      CHART_COLORS.phenotype,
      t("souche.lab.scatterNote"),
    );
    return localizeCharts([...base, scatter], soucheTranslator(locale));
  }, [state, locale, scatterX, scatterY, t]);
  const charts = useMemo(
    () => allCharts.filter((chart) => visibleCharts.includes(chart.id)),
    [allCharts, visibleCharts],
  );
  const toggleChart = (id: string) =>
    setVisibleCharts((previous) =>
      previous.includes(id) ? previous.filter((entry) => entry !== id) : [...previous, id],
    );
  const spaceColumns = Math.min(
    Math.max(1, Math.round(advanced.columns)),
    Math.max(1, config.demes),
  );
  // Modes disponibles pour cette population : au-dela du plafond, le mode visuel par
  // individu disparait au lieu d'etre echantillonne.
  const modes = useMemo(() => availableModes(state.individuals.length), [state.individuals.length]);
  const effectiveMode: StageDisplayMode = modes.includes(displayMode)
    ? displayMode
    : budget.forceAggregate
      ? "demes"
      : "density";
  const display = useMemo<StageDisplay>(
    () => ({
      // Le budget impose l'affichage agrege : un blob par sous-population. Ce n'est
      // pas un refus, c'est la seule facon de dessiner 7 200 individus lisiblement.
      mode: budget.forceAggregate ? "demes" : effectiveMode,
      cap: 500,
      deme: displayDeme !== null && displayDeme < config.demes ? displayDeme : null,
    }),
    [budget.forceAggregate, config.demes, displayDeme, effectiveMode],
  );
  const stage = useMemo(() => stageBlobs(state, display), [display, state]);
  const displayNotice = useMemo(() => {
    const { stats } = stage;
    if (stats.aggregated) {
      return t("souche.lab.displayAggregated", { blobs: stats.blobs, total: stats.total });
    }
    if (stats.sampled) {
      return t("souche.lab.displaySampled", { shown: stats.shown, total: stats.total });
    }
    return t("souche.lab.displayNotice", { shown: stats.shown, total: stats.total });
  }, [stage, t]);

  const selected = selectedId === null ? null : state.individuals.find((individual) => individual.id === selectedId);
  const selectedPhenotype = selected ? phenotypeOf(selected.genotype, state.config) : null;
  const finished = state.generation >= state.config.generations;

  const exportStageImage = useCallback(() => {
    const canvas = stageWrapRef.current?.querySelector("canvas");
    const dataUrl = canvas?.toDataURL("image/png");
    if (!dataUrl) return;
    downloadBlob("souche-laboratoire.png", dataUrlToBlob(dataUrl, "image/png"));
    setExportNotice(t("souche.lab.exportDone"));
  }, [t]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-end gap-2 rounded-lg border border-border bg-card px-3 py-2">
        <label className="flex min-w-[180px] flex-col gap-1 text-xs">
          <span className="text-muted-foreground">{t("souche.lab.preset")}</span>
          <select
            value={presetId}
            onChange={(event) => choosePreset(event.target.value)}
            className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground"
          >
            {PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => setRunning((value) => !value)}
          disabled={finished}
          className="rounded-md border border-royal-blue px-3 py-1.5 text-sm font-medium text-foreground disabled:opacity-40"
          title={running ? t("souche.controls.holdHelp") : t("souche.controls.playHelp")}
        >
          {running ? t("souche.controls.pause") : t("souche.controls.play")}
        </button>
        <div role="group" aria-label={t("souche.controls.speedLabel")} className="flex items-center gap-1">
          {[0.5, 1, 2, 4].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setSpeed(value)}
              aria-pressed={speed === value}
              title={t("souche.controls.speedHelp", { rate: value })}
              className="rounded px-2 py-1 text-xs"
              style={{
                border: "1px solid var(--souche-border)",
                background: speed === value ? "var(--souche-accent)" : "transparent",
                color: speed === value ? "var(--souche-on-accent)" : "inherit",
              }}
            >
              {value}x
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            advance();
          }}
          disabled={finished}
          className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-40"
          title={t("souche.controls.step")}
        >
          {t("souche.controls.step")}
        </button>
        <button
          type="button"
          onClick={() => apply({ ...config })}
          className="rounded-md border border-border px-3 py-1.5 text-sm"
          title={t("souche.controls.reset")}
        >
          {t("souche.controls.reset")}
        </button>
        <button
          type="button"
          onClick={() => (batchProgress ? cancelBatch() : advanceBy(10))}
          disabled={finished && !batchProgress}
          title={t("souche.lab.hintStepTen")}
          className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-40"
        >
          {batchProgress ? t("souche.lab.stopTen") : t("souche.lab.stepTen")}
        </button>
        {batchProgress ? (
          <p role="status" aria-live="polite" className="text-xs text-muted-foreground">
            {t("souche.lab.batchProgress", { done: batchProgress.done, total: batchProgress.total })}
          </p>
        ) : null}
        <button
          type="button"
          onClick={exportStageImage}
          title={t("souche.lab.hintExportImage")}
          className="rounded-md border border-border px-3 py-1.5 text-sm"
        >
          {t("souche.lab.exportImage")}
        </button>
        <p className="ml-auto text-xs text-muted-foreground" role="status" aria-live="polite">
          {t("souche.lab.generation")} {state.generation} / {state.config.generations} ·{" "}
          {t("souche.lab.population")} {state.individuals.length}
        </p>
        {configNotice ? (
          <p role="status" aria-live="polite" className="text-xs text-amber-500">
            {configNotice}
          </p>
        ) : null}
        {exportNotice ? (
          <p role="status" aria-live="polite" className="text-xs text-muted-foreground">
            {exportNotice}
          </p>
        ) : null}
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
            <label className="flex items-center gap-1.5">
              <span className="text-muted-foreground">{t("souche.lab.display")}</span>
              <select
                value={budget.forceAggregate ? "demes" : effectiveMode}
                disabled={budget.forceAggregate}
                aria-label={t("souche.lab.display")}
                title={
                  budget.forceAggregate
                    ? t("souche.lab.budgetLocked", { pairs: budget.pairs, budget: PAIR_BUDGET_LITERAL })
                    : t("souche.lab.hintDisplay")
                }
                onChange={(event) => setDisplayMode(event.target.value as StageDisplayMode)}
                className="rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground"
              >
                <option value="all" disabled={!modes.includes("all")}>
                  {t("souche.lab.displayAll")}
                </option>
                <option value="sample">{t("souche.lab.displaySample")}</option>
                <option value="demes">{t("souche.lab.displayDemes")}</option>
                <option value="density">{t("souche.lab.displayDensity")}</option>
              </select>
            </label>
            <label className="flex items-center gap-1.5">
              <span className="text-muted-foreground">{t("souche.lab.displayScope")}</span>
              <select
                value={displayDeme === null ? "all" : String(displayDeme)}
                aria-label={t("souche.lab.displayScope")}
                title={t("souche.lab.hintDisplayScope")}
                onChange={(event) =>
                  setDisplayDeme(event.target.value === "all" ? null : Number(event.target.value))
                }
                className="rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground"
              >
                <option value="all">{t("souche.lab.displayScopeAll")}</option>
                {Array.from({ length: Math.max(1, config.demes) }, (_, index) => (
                  <option key={`scope-${index}`} value={String(index)}>
                    {t("souche.lab.displayScopeDeme", { n: index + 1 })}
                  </option>
                ))}
              </select>
            </label>
            <p role="status" className="text-muted-foreground">
              {displayNotice}
            </p>
            {!modes.includes("all") ? (
              <p className="w-full text-xs text-muted-foreground">
                {t("souche.lab.individualModeGone", { people: state.individuals.length })}
              </p>
            ) : null}
            {budget.overBudget ? (
              <p className="w-full text-xs text-amber-500">
                {t("souche.lab.budgetOver", { pairs: budget.pairs, budget: PAIR_BUDGET_LITERAL })}
              </p>
            ) : null}
          </div>
          <div ref={stageWrapRef} className="min-h-0">
            <EvolutionStage
              state={state}
              display={display}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="mb-2 text-sm font-semibold">{t("souche.lab.parameters")}</p>
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label={t("souche.lab.seed")}
              value={config.seed}
              min={0}
              step={1}
              onChange={(value) => setConfig({ ...config, seed: value })}
            />
            <NumberField
              label={t("souche.lab.demes")}
              value={config.demes}
              min={1}
              max={12}
              step={1}
              onChange={(value) => setConfig({ ...config, demes: Math.max(1, value), optimum: Array.from({ length: Math.max(1, value) }, (_, index) => config.optimum[index] ?? config.optimum[0] ?? 0) })}
            />
            <NumberField
              label={t("souche.lab.individuals")}
              value={config.individualsPerDeme}
              min={20}
              max={600}
              step={10}
              onChange={(value) => setConfig({ ...config, individualsPerDeme: value })}
            />
            <NumberField
              label={t("souche.lab.loci")}
              value={config.loci}
              min={1}
              max={16}
              step={1}
              onChange={(value) => setConfig({ ...config, loci: value })}
            />
            <NumberField
              label={t("souche.lab.mutation")}
              value={config.mutationRate}
              min={0}
              max={0.1}
              step={0.001}
              onChange={(value) => setConfig({ ...config, mutationRate: value })}
            />
            <NumberField
              label={t("souche.lab.effect")}
              value={config.effectSize}
              min={0}
              max={1}
              step={0.01}
              onChange={(value) => setConfig({ ...config, effectSize: value })}
            />
            <NumberField
              label={t("souche.lab.selection")}
              value={config.selectionWidth}
              min={0}
              max={5}
              step={0.1}
              onChange={(value) => setConfig({ ...config, selectionWidth: value })}
            />
            {Array.from({ length: Math.max(1, config.demes) }, (_, index) => (
              <NumberField
                key={`optimum-${index}`}
                label={
                  config.demes > 1
                    ? t("souche.lab.optimumDeme", { n: index + 1 })
                    : t("souche.lab.optimum")
                }
                value={config.optimum[index] ?? config.optimum[0] ?? 0}
                step={0.5}
                onChange={(value) => {
                  const optimum = Array.from(
                    { length: Math.max(1, config.demes) },
                    (_, slot) => config.optimum[slot] ?? config.optimum[0] ?? 0,
                  );
                  optimum[index] = value;
                  setConfig({ ...config, optimum });
                }}
              />
            ))}
            <NumberField
              label={t("souche.lab.migration")}
              value={config.migrationRate}
              min={0}
              max={0.2}
              step={0.005}
              onChange={(value) => setConfig({ ...config, migrationRate: value })}
            />
            <NumberField
              label={t("souche.lab.assortative")}
              value={config.assortativeMating}
              min={0}
              max={5}
              step={0.1}
              onChange={(value) => setConfig({ ...config, assortativeMating: value })}
            />
          </div>
          <details className="mt-3 rounded-md border border-border px-2 py-1.5">
            <summary className="cursor-pointer text-xs font-medium text-foreground">
              {t("souche.lab.advanced")}
            </summary>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <NumberField
                label={t("souche.lab.dominance")}
                value={advanced.dominance}
                min={-1}
                max={1}
                step={0.05}
                hint={t("souche.lab.hintDominance")}
                onChange={(value) => patch({ dominance: value })}
              />
              {advanced.dominancePerLocus
                ? Array.from({ length: Math.max(1, config.loci) }, (_, locus) => (
                    <NumberField
                      key={`dominance-${locus}`}
                      label={t("souche.lab.dominanceLocus", { n: locus + 1 })}
                      value={advanced.dominanceLoci[locus] ?? 0}
                      min={-1}
                      max={1}
                      step={0.05}
                      hint={t("souche.lab.hintDominance")}
                      onChange={(value) => {
                        const dominanceLoci = Array.from(
                          { length: Math.max(1, config.loci) },
                          (_, slot) => advanced.dominanceLoci[slot] ?? 0,
                        );
                        dominanceLoci[locus] = value;
                        patch({ dominanceLoci });
                      }}
                    />
                  ))
                : null}
              <NumberField
                label={t("souche.lab.drift")}
                value={advanced.drift}
                min={-1}
                max={1}
                step={0.01}
                hint={t("souche.lab.hintDrift")}
                onChange={(value) => patch({ drift: value })}
              />
              <NumberField
                label={t("souche.lab.amplitude")}
                value={advanced.amplitude}
                min={0}
                max={100}
                step={1}
                hint={t("souche.lab.hintAmplitude")}
                onChange={(value) => patch({ amplitude: value })}
              />
              {advanced.amplitude > 0 ? (
                <NumberField
                  label={t("souche.lab.period")}
                  value={advanced.period}
                  min={2}
                  max={500}
                  step={1}
                  hint={t("souche.lab.hintPeriod")}
                  onChange={(value) => patch({ period: value })}
                />
              ) : null}
              {advanced.space ? (
                <>
                  <NumberField
                    label={t("souche.lab.columns")}
                    value={advanced.columns}
                    min={1}
                    max={Math.max(1, config.demes)}
                    step={1}
                    hint={t("souche.lab.hintColumns")}
                    onChange={(value) => patch({ columns: value })}
                  />
                  <NumberField
                    label={t("souche.lab.falloff")}
                    value={advanced.falloff}
                    min={0.1}
                    max={100}
                    step={0.1}
                    hint={t("souche.lab.hintFalloff")}
                    onChange={(value) => patch({ falloff: value })}
                  />
                </>
              ) : null}
              {advanced.space && spaceColumns > 1 ? (
                <NumberField
                  label={t("souche.lab.barrier")}
                  value={advanced.barrierColumn}
                  min={0}
                  max={spaceColumns - 1}
                  step={1}
                  hint={t("souche.lab.hintBarrier")}
                  onChange={(value) => patch({ barrierColumn: value })}
                />
              ) : null}
              {advanced.linkage ? (
                <NumberField
                  label={t("souche.lab.recombination")}
                  value={advanced.recombination}
                  min={0}
                  max={0.5}
                  step={0.01}
                  hint={t("souche.lab.hintRecombination")}
                  onChange={(value) => patch({ recombination: value })}
                />
              ) : null}
              {advanced.epistasis ? (
                <>
                  <NumberField
                    label={t("souche.lab.locusA")}
                    value={advanced.epistasisA}
                    min={0}
                    max={Math.max(0, config.loci - 1)}
                    step={1}
                    hint={t("souche.lab.hintLocusA")}
                    onChange={(value) => patch({ epistasisA: value })}
                  />
                  <NumberField
                    label={t("souche.lab.locusB")}
                    value={advanced.epistasisB}
                    min={0}
                    max={Math.max(0, config.loci - 1)}
                    step={1}
                    hint={t("souche.lab.hintLocusB")}
                    onChange={(value) => patch({ epistasisB: value })}
                  />
                  <NumberField
                    label={t("souche.lab.penalty")}
                    value={advanced.epistasisPenalty}
                    min={0}
                    max={0.9}
                    step={0.05}
                    hint={t("souche.lab.hintPenalty")}
                    onChange={(value) => patch({ epistasisPenalty: value })}
                  />
                </>
              ) : null}
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs">
              <label className="flex items-center gap-1.5" title={t("souche.lab.hintSpace")}>
                <input
                  type="checkbox"
                  checked={advanced.space}
                  onChange={(event) => {
                    const enabled = event.target.checked;
                    // Une grille a besoin d'au moins deux sous-populations : sans ce
                    // minimum, le moteur ignore `space` et le reglage serait un leurre.
                    if (enabled && config.demes < 2) {
                      const optimum = config.optimum[0] ?? 0;
                      setConfig({ ...config, demes: 2, optimum: [optimum, config.optimum[1] ?? optimum] });
                    }
                    patch({
                      space: enabled,
                      columns: enabled
                        ? Math.min(Math.max(2, advanced.columns), Math.max(2, config.demes))
                        : advanced.columns,
                    });
                  }}
                />
                {t("souche.lab.space")}
              </label>
              <label
                className="flex items-center gap-1.5"
                title={t("souche.lab.hintDominancePerLocus")}
              >
                <input
                  type="checkbox"
                  checked={advanced.dominancePerLocus}
                  onChange={(event) => patch({ dominancePerLocus: event.target.checked })}
                />
                {t("souche.lab.dominancePerLocus")}
              </label>
              <label className="flex items-center gap-1.5" title={t("souche.lab.hintLinkage")}>
                <input
                  type="checkbox"
                  checked={advanced.linkage}
                  onChange={(event) => patch({ linkage: event.target.checked })}
                />
                {t("souche.lab.linkage")}
              </label>
              <label className="flex items-center gap-1.5" title={t("souche.lab.hintEpistasis")}>
                <input
                  type="checkbox"
                  checked={advanced.epistasis}
                  onChange={(event) => patch({ epistasis: event.target.checked })}
                />
                {t("souche.lab.epistasis")}
              </label>
            </div>
          </details>
          <button
            type="button"
            onClick={() => apply({ ...config })}
            className="mt-3 w-full rounded-md border border-royal-blue px-3 py-1.5 text-sm font-medium text-foreground"
          >
            {t("souche.lab.apply")}
          </button>
          {selected ? (
            <p className="mt-2 text-xs text-muted-foreground">
              {t("souche.lab.selected")} #{selected.id} · {t("souche.lab.deme")} {selected.deme + 1} ·{" "}
              {t("souche.lab.phenotype")} {selectedPhenotype?.toFixed(2)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <p className="mb-2 text-sm font-semibold">{t("souche.lab.charts")}</p>
        <div className="mb-2 flex flex-wrap items-end gap-2 text-xs">
          <label className="flex flex-col gap-1">
            <span className="text-muted-foreground">X</span>
            <select
              value={scatterX}
              title={t("souche.lab.hintScatter")}
              onChange={(event) => setScatterX(event.target.value as HistoryVariable)}
              className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground"
            >
              {Object.entries(HISTORY_VARIABLES).map(([id, variable]) => (
                <option key={id} value={id}>
                  {t(variable.key)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-muted-foreground">Y</span>
            <select
              value={scatterY}
              title={t("souche.lab.hintScatter")}
              onChange={(event) => setScatterY(event.target.value as HistoryVariable)}
              className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground"
            >
              {Object.entries(HISTORY_VARIABLES).map(([id, variable]) => (
                <option key={id} value={id}>
                  {t(variable.key)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mb-2 flex flex-wrap gap-1">
          {allCharts.map((chart) => {
            const active = visibleCharts.includes(chart.id);
            return (
              <button
                key={chart.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleChart(chart.id)}
                title={chart.title}
                className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                  active
                    ? "border-royal-blue bg-royal-blue/10 text-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {chart.title}
              </button>
            );
          })}
        </div>
        {charts.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("souche.lab.noCharts")}</p>
        ) : null}
        <div className="grid gap-4 lg:grid-cols-2">
          {charts.map((chart) => (
            <ChartCanvas key={chart.id} spec={chart} />
          ))}
        </div>
      </div>
    </div>
  );
}
