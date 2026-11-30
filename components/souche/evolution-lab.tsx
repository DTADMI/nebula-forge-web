"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ChartCanvas } from "@/components/souche/chart-canvas";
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
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [dominance, setDominance] = useState(0);
  const [linkageEnabled, setLinkageEnabled] = useState(false);
  const [recombinationRate, setRecombinationRate] = useState(0.5);
  const [epistasisEnabled, setEpistasisEnabled] = useState(false);
  const [epistasisA, setEpistasisA] = useState(0);
  const [epistasisB, setEpistasisB] = useState(1);
  const [epistasisPenalty, setEpistasisPenalty] = useState(0.2);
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

  const advance = useCallback(() => {
    setState((previous) => {
      if (previous.generation >= previous.config.generations) return previous;
      return stepGeneration(previous, { cache: cacheRef.current });
    });
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(advance, 120);
    return () => window.clearInterval(timer);
  }, [running, advance]);

  const buildConfig = useCallback(
    (base: SoucheConfig): SoucheConfig => ({
      ...base,
      dominance: dominance === 0 ? undefined : dominance,
      linkage: linkageEnabled
        ? {
            chromosomes: Array.from({ length: base.loci }, (_, index) =>
              index < Math.ceil(base.loci / 2) ? 0 : 1,
            ),
            recombinationRate,
          }
        : undefined,
      epistasis: epistasisEnabled
        ? [
            {
              a: Math.min(epistasisA, base.loci - 1),
              b: Math.min(epistasisB, base.loci - 1),
              penalty: epistasisPenalty,
            },
          ]
        : undefined,
    }),
    [
      dominance,
      linkageEnabled,
      recombinationRate,
      epistasisEnabled,
      epistasisA,
      epistasisB,
      epistasisPenalty,
    ],
  );

  const restart = useCallback((next: SoucheConfig) => {
    setRunning(false);
    setSelectedId(null);
    cacheRef.current = createDefaultFitnessCache();
    setConfig(next);
    setState(prewarm(next));
  }, []);

  const apply = useCallback(
    (next: SoucheConfig) => restart(buildConfig(next)),
    [buildConfig, restart],
  );

  const choosePreset = (id: string) => {
    const preset = PRESETS.find((entry) => entry.id === id);
    if (!preset) return;
    setPresetId(id);
    setDominance(0);
    setLinkageEnabled(false);
    setEpistasisEnabled(false);
    restart({ ...preset.config, dominance: undefined, linkage: undefined, epistasis: undefined });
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
  const selected = selectedId === null ? null : state.individuals.find((individual) => individual.id === selectedId);
  const selectedPhenotype = selected ? phenotypeOf(selected.genotype, state.config) : null;
  const finished = state.generation >= state.config.generations;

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
          title={running ? t("souche.controls.pause") : t("souche.controls.play")}
        >
          {running ? t("souche.controls.pause") : t("souche.controls.play")}
        </button>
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
        <p className="ml-auto text-xs text-muted-foreground" role="status" aria-live="polite">
          {t("souche.lab.generation")} {state.generation} / {state.config.generations} ·{" "}
          {t("souche.lab.population")} {state.individuals.length}
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <EvolutionStage state={state} selectedId={selectedId} onSelect={setSelectedId} />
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
            <NumberField
              label={t("souche.lab.optimum")}
              value={config.optimum[0] ?? 0}
              step={0.5}
              onChange={(value) => setConfig({ ...config, optimum: [value, ...config.optimum.slice(1)] })}
            />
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
            <NumberField
              label={t("souche.lab.dominance")}
              value={dominance}
              min={-1}
              max={1}
              step={0.05}
              hint={t("souche.lab.hintDominance")}
              onChange={setDominance}
            />
            {linkageEnabled ? (
              <NumberField
                label={t("souche.lab.recombination")}
                value={recombinationRate}
                min={0}
                max={0.5}
                step={0.01}
                hint={t("souche.lab.hintRecombination")}
                onChange={setRecombinationRate}
              />
            ) : null}
            {epistasisEnabled ? (
              <>
                <NumberField
                  label={t("souche.lab.locusA")}
                  value={epistasisA}
                  min={0}
                  max={Math.max(0, config.loci - 1)}
                  step={1}
                  hint={t("souche.lab.hintLocusA")}
                  onChange={setEpistasisA}
                />
                <NumberField
                  label={t("souche.lab.locusB")}
                  value={epistasisB}
                  min={0}
                  max={Math.max(0, config.loci - 1)}
                  step={1}
                  hint={t("souche.lab.hintLocusB")}
                  onChange={setEpistasisB}
                />
                <NumberField
                  label={t("souche.lab.penalty")}
                  value={epistasisPenalty}
                  min={0}
                  max={0.9}
                  step={0.05}
                  hint={t("souche.lab.hintPenalty")}
                  onChange={setEpistasisPenalty}
                />
              </>
            ) : null}
          </div>
          <div className="mt-2 flex flex-wrap gap-3 text-xs">
            <label className="flex items-center gap-1.5" title={t("souche.lab.hintLinkage")}>
              <input
                type="checkbox"
                checked={linkageEnabled}
                onChange={(event) => setLinkageEnabled(event.target.checked)}
              />
              {t("souche.lab.linkage")}
            </label>
            <label className="flex items-center gap-1.5" title={t("souche.lab.hintEpistasis")}>
              <input
                type="checkbox"
                checked={epistasisEnabled}
                onChange={(event) => setEpistasisEnabled(event.target.checked)}
              />
              {t("souche.lab.epistasis")}
            </label>
          </div>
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
