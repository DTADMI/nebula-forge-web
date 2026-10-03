"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import {
  type SimParams,
  type SimOutput,
  type ScenarioName,
  type WealthTaxBracket,
  type IncomeTaxBracket,
  type CitizenProfile,
  DEFAULT_PARAMS,
  SCENARIOS,
  CITIZEN_PROFILES,
  simulate,
  applySpectrum,
  getDimensionValue,
  SPECTRUM_DIMENSIONS,
} from "@/lib/simulator/engine";
import { useI18n } from "@/lib/i18n";
import { ResponsiveTable } from "@/components/ui/responsive-table";

// ──────────────────────────────────────────
// HELPERS
// ──────────────────────────────────────────

const LS_KEY_PARAMS = "simulator-params";
const LS_KEY_MODE = "simulator-mode";
const LS_KEY_SCENARIO = "simulator-scenario";
const LS_KEY_PROFILE = "simulator-custom-profile";

const fmtB = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}B` : `${n.toFixed(1)}G`);
const fmtPct = (n: number) => `${n.toFixed(1)}%`;
const fmtMoney = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(0)}k` : `${n}`;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function readLS<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}

function writeLS(key: string, val: unknown) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* quota exceeded, silently ignore */ }
}

import GlossaryTooltip from "@/components/ui/glossary-tooltip";
import NationalizationPanel from "@/components/simulator/nationalization-panel";
import ImmigrationPanel, { DEFAULT_IMMIGRATION } from "@/components/simulator/immigration-panel";
import WorkerExploitationPanel, { DEFAULT_WORKER_EXPLOITATION } from "@/components/simulator/worker-panel";
import AgriculturePanel, { DEFAULT_AGRICULTURE } from "@/components/simulator/agriculture-panel";
import EcologyPanel, { DEFAULT_ECOLOGY } from "@/components/simulator/ecology-panel";
import DigitalSovereigntyPanel, { DEFAULT_DIGITAL } from "@/components/simulator/digital-sovereignty-panel";
import InterprovincialPanel, { DEFAULT_INTERPROVINCIAL } from "@/components/simulator/interprovincial-panel";
import CrimeAndPrecarityPanel, { DEFAULT_CRIME_PRECARITY } from "@/components/simulator/crime-precarity-panel";
import InheritancePanel from "@/components/simulator/inheritance-panel";
import { DEFAULT_INHERITANCE_PARAMS } from "@/lib/simulator/inheritance";
import type { InheritanceParams } from "@/lib/simulator/inheritance";
import LinguisticDiversityPanel from "@/components/simulator/linguistic-diversity-panel";
import { DEFAULT_LINGUISTIC } from "@/lib/simulator/linguistic-diversity";
import MediaDemocracyPanel from "@/components/simulator/media-democracy-panel";
import { DEFAULT_MEDIA_DEMOCRACY } from "@/lib/simulator/media-democracy";
import OrganizedCrimePanel from "@/components/simulator/organized-crime-panel";
import { DEFAULT_ORGANIZED_CRIME } from "@/lib/simulator/organized-crime";
import type { OrganizedCrimeParams } from "@/lib/simulator/organized-crime";
import type { CrimeAndPrecarityParams } from "@/lib/simulator/crime-precarity";
import type { LinguisticDiversityParams } from "@/lib/simulator/linguistic-diversity";
import WealthTaxMythsPanel from "@/components/simulator/wealth-tax-myths-panel";
import DepoliticizationPanel from "@/components/simulator/depoliticization-panel";
import { DEFAULT_DEPOLITICIZATION } from "@/lib/simulator/depoliticization";
import type { DepoliticizationParams } from "@/lib/simulator/depoliticization";
import { CsguPanel } from "@/components/simulator/csgu-panel";
import { DEFAULT_CSGU } from "@/lib/simulator/csgu";
import type { CsguParams } from "@/lib/simulator/csgu";
import { IrpPanel } from "@/components/simulator/irp-panel";
import { DEFAULT_IRP } from "@/lib/simulator/irp";
import type { IrpParams } from "@/lib/simulator/irp";
import { IurPanel } from "@/components/simulator/iur-panel";
import { DEFAULT_IUR } from "@/lib/simulator/iur";
import type { IurParams } from "@/lib/simulator/iur";
import { JobGuaranteePanel } from "@/components/simulator/job-guarantee-panel";
import { DEFAULT_JG } from "@/lib/simulator/job-guarantee";
import type { JobGuaranteeParams } from "@/lib/simulator/job-guarantee";
import HousingPanel from "@/components/simulator/housing-panel";
import { DEFAULT_HOUSING } from "@/lib/simulator/housing";
import type { HousingParams } from "@/lib/simulator/housing";

function Kpi({ label, value, delta, color = "blue", tooltipId: termId }: {
  label: string; value: string; delta?: string; color?: string; tooltipId?: string;
}) {
  const c: Record<string, string> = {
    blue: "bg-blue-900/40 border-blue-500/30", green: "bg-green-900/40 border-green-500/30",
    red: "bg-red-900/40 border-red-500/30", yellow: "bg-yellow-900/40 border-yellow-500/30",
    purple: "bg-purple-900/40 border-purple-500/30", teal: "bg-teal-900/40 border-teal-500/30",
    pink: "bg-pink-900/40 border-pink-500/30",
  };
  return (
    <div className={`rounded-lg border p-3 ${c[color] ?? c.blue}`}>
      <p className="text-xs text-gray-400 mb-0.5">
        {termId ? <GlossaryTooltip term={termId}>{label}</GlossaryTooltip> : label}
      </p>
      <p className="text-xl font-bold tabular-nums">{value}</p>
      {delta && <p className="text-xs mt-0.5 text-gray-400">{delta}</p>}
    </div>
  );
}

function Slider({ label, value, min, max, step, unit = "", onChange, hint, tooltipId: termId }: {
  label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (v: number) => void; hint?: string; tooltipId?: string;
}) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState("");
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const fmtVal = (v: number) => {
    if (v >= 1_000_000) return (v / 1_000_000).toFixed(1) + "M";
    if (v >= 1000) return (v / 1000).toFixed(0) + "k";
    if (step >= 1) return v.toFixed(0);
    if (step >= 0.1) return v.toFixed(1);
    return v.toFixed(2);
  };
  const startEdit = () => { setEditVal(String(value)); setEditing(true); };
  const commitEdit = () => {
    const parsed = parseFloat(editVal);
    if (!isNaN(parsed)) { onChange(clamp(parsed, min, max)); }
    setEditing(false);
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <label className="text-gray-300 font-medium">
          {termId ? <GlossaryTooltip term={termId}>{label}</GlossaryTooltip> : label}
        </label>
        <button
          onClick={editing ? commitEdit : startEdit}
          className="tabular-nums text-gray-400 font-mono text-xs hover:text-white transition-colors cursor-pointer border-b border-dotted border-gray-600 hover:border-gray-400"
          title={t("simulator.clickToEnterValue")}
        >
          {editing ? (
            <input
              type="number"
              value={editVal}
              aria-label={label}
              onChange={(e) => setEditVal(e.target.value)}
              onBlur={commitEdit}
              onKeyDown={(e) => { if (e.key === "Enter") commitEdit(); if (e.key === "Escape") setEditing(false); }}
              className="w-20 bg-gray-800 border border-gray-600 rounded px-1 py-0 text-xs text-right font-mono"
              autoFocus
              min={min}
              max={max}
              step={step}
            />
          ) : (
            <>{fmtVal(value)}{unit}</>
          )}
        </button>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        title={hint ?? label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-gray-700 rounded-full appearance-none cursor-pointer accent-blue-500
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-400" />
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

function Toggle({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <div className="flex items-start justify-between py-1.5 gap-3">
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-300">{label}</p>
        {hint && <p className="text-xs text-gray-500">{hint}</p>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors ${value ? "bg-green-600" : "bg-gray-600"}`}
        role="switch"
        aria-checked={value}
        aria-label={label}
      >
        <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${value ? "translate-x-5" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

// ──────────────────────────────────────────
// GRAPHIQUE – BARRES
// ──────────────────────────────────────────

function WealthBarChart({ deciles }: { deciles: SimOutput["deciles"] }) {
  const { t } = useI18n();
  const maxShare = Math.max(...deciles.map((d) => d.wealthShare));
  return (
    <div className="w-full" role="img" aria-label={t("simulator.distribution")}>
      <div className="flex items-end gap-1 sm:gap-2">
        {deciles.map((d) => {
          const color = d.decile >= 9 ? "#ef4444" : d.decile >= 7 ? "#f59e0b" : d.decile >= 5 ? "#eab308" : "#22c55e";
          const height = Math.max(2, (d.wealthShare / maxShare) * 100);
          return (
            <div key={d.decile} className="flex-1 min-w-0 flex flex-col items-center gap-1">
              <span className="hidden sm:block text-[10px] tabular-nums text-gray-200">{d.wealthShare.toFixed(1)}%</span>
              <div className="w-full h-28 sm:h-36 flex items-end">
                <div
                  className="w-full rounded-sm opacity-85"
                  style={{ height: `${height}%`, backgroundColor: color }}
                  title={`${d.label}: ${d.wealthShare.toFixed(1)}%`}
                />
              </div>
              <span className="text-[9px] sm:text-[10px] text-gray-400">{d.decile}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────
// GINI – BARRES
// ──────────────────────────────────────────

function GiniChart({ before, after, t }: { before: number; after: number; t: (k: string) => string }) {
  return (
    <div className="flex items-end justify-center gap-8 h-36" role="img" aria-label={`Gini avant: ${before.toFixed(3)}, après: ${after.toFixed(3)}`}>
      <div className="text-center">
        <div className="w-14 bg-red-600/70 rounded-t-md mx-auto transition-all" style={{ height: `${Math.min(100, before * 180)}px` }} />
        <p className="text-xs text-gray-400 mt-1">{t("simulator.before")}</p>
        <p className="text-lg font-bold text-red-400">{before.toFixed(3)}</p>
      </div>
      <div className="text-center">
        <div className="w-14 bg-green-600/70 rounded-t-md mx-auto transition-all" style={{ height: `${Math.min(100, after * 180)}px` }} />
        <p className="text-xs text-gray-400 mt-1">{t("simulator.after")}</p>
        <p className="text-lg font-bold text-green-400">{after.toFixed(3)}</p>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────
// ÉDITEUR DE PALIERS
// ──────────────────────────────────────────

function WealthBracketEditor({ brackets, onChange }: { brackets: WealthTaxBracket[]; onChange: (b: WealthTaxBracket[]) => void }) {
  const { t } = useI18n();
  const add = () => {
    const last = brackets[brackets.length - 1];
    const n = last.threshold === Infinity ? 20_000_000 : last.threshold * 2;
    onChange([...brackets.slice(0, -1), { threshold: n === Infinity ? 20_000_000 : n, rate: last.rate + 0.5 }, { threshold: Infinity, rate: last.rate + 1 }]);
  };
  const rm = (i: number) => { if (brackets.length > 2) onChange(brackets.filter((_, j) => j !== i)); };
  return (
    <div className="space-y-1">
      {brackets.map((b, i) => (
        <div key={i} className="grid grid-cols-[2rem_1fr_1fr_2fr_1.5rem] items-center gap-2 text-xs py-0.5">
          <span className="text-gray-500 text-right font-mono">{i + 1}</span>
          <span className="text-gray-400 text-right font-mono truncate">{b.threshold === Infinity ? "+Inf" : `${fmtMoney(b.threshold)}$`}</span>
          <span className="text-yellow-400 text-right font-mono">{b.rate.toFixed(1)}%</span>
          <input type="range" min={0} max={5} step={0.1} value={b.rate}
            aria-label={t("simulator.bracketRate")}
            onChange={(e) => { const nb = [...brackets]; nb[i] = { ...nb[i], rate: Number(e.target.value) }; onChange(nb); }}
            className="w-full h-1 accent-yellow-400" />
          {b.threshold !== Infinity && brackets.length > 2 ? (
            <button onClick={() => rm(i)} className="text-red-400 hover:text-red-300 text-lg leading-none text-center" aria-label={t("simulator.remove")}>&times;</button>
          ) : <span />}
        </div>
      ))}
      <button onClick={add} className="text-xs text-blue-400 hover:text-blue-300 mt-1">{t("simulator.addBracket")}</button>
    </div>
  );
}

function IncomeBracketEditor({ brackets, onChange }: { brackets: IncomeTaxBracket[]; onChange: (b: IncomeTaxBracket[]) => void }) {
  const { t } = useI18n();
  const add = () => {
    const last = brackets[brackets.length - 1];
    const n = last.threshold === Infinity ? 350_000 : last.threshold + 100_000;
    onChange([...brackets.slice(0, -1), { threshold: n, federalRate: last.federalRate + 3, quebecRate: last.quebecRate + 2 }, { threshold: Infinity, federalRate: last.federalRate + 5, quebecRate: last.quebecRate + 3 }]);
  };
  const rm = (i: number) => { if (brackets.length > 2) onChange(brackets.filter((_, j) => j !== i)); };
  return (
    <div className="space-y-1">
      {brackets.map((b, i) => (
        <div key={i} className="grid grid-cols-[2rem_1fr_1fr_1fr_1.5rem] items-center gap-1 text-xs py-0.5">
          <span className="text-gray-500 text-right font-mono">{i + 1}</span>
          <span className="text-gray-400 text-right font-mono truncate">{b.threshold === Infinity ? "+Inf" : `${fmtMoney(b.threshold)}$`}</span>
          <span className="text-blue-400 text-right font-mono">F {b.federalRate}%</span>
          <span className="text-cyan-400 text-right font-mono">Q {b.quebecRate}%</span>
          {b.threshold !== Infinity && brackets.length > 2 ? (
            <button onClick={() => rm(i)} className="text-red-400 hover:text-red-300 text-lg leading-none text-center" aria-label={t("simulator.remove")}>&times;</button>
          ) : <span />}
        </div>
      ))}
      <button onClick={add} className="text-xs text-blue-400 hover:text-blue-300 mt-1">{t("simulator.addBracket")}</button>
    </div>
  );
}

// ──────────────────────────────────────────
// TABLEAU DE COMPARAISON - Sim vs Baseline
// ──────────────────────────────────────────

function ComparisonTable({ output, baseline, t }: { output: SimOutput; baseline: SimOutput; t: (k: string) => string }) {
  const rows = [
    { label: t("simulator.giniAfter"), sim: output.giniAfter.toFixed(3), base: baseline.giniAfter.toFixed(3), lower: true, tooltip: "gini" },
    { label: t("simulator.top1"), sim: output.top1PctWealth.toFixed(1) + "%", base: baseline.top1PctWealth.toFixed(1) + "%", lower: true, tooltip: "top-one-pct" },
    { label: t("simulator.taxRevenue"), sim: fmtB(output.totalTaxRevenue) + "$", base: fmtB(baseline.totalTaxRevenue) + "$", lower: false, tooltip: "tax-revenue" },
    { label: t("simulator.budgetBalance"), sim: fmtB(output.budgetBalance) + "$", base: fmtB(baseline.budgetBalance) + "$", lower: false, tooltip: "budget-balance" },
    { label: t("simulator.povertyRate"), sim: output.povertyRate.toFixed(1) + "%", base: baseline.povertyRate.toFixed(1) + "%", lower: true, tooltip: "poverty-rate" },
    { label: t("simulator.ubiCost"), sim: fmtB(output.ubiCost) + "$", base: fmtB(baseline.ubiCost) + "$", lower: false, tooltip: "ubi" },
    { label: t("simulator.capitalFlight"), sim: fmtB(output.capitalFlightLoss) + "$", base: fmtB(baseline.capitalFlightLoss) + "$", lower: true, tooltip: "capital-flight" },
    { label: t("simulator.socialSpending"), sim: fmtB(output.socialSpending) + "$", base: fmtB(baseline.socialSpending) + "$", lower: false, tooltip: "social-spending" },
    { label: t("simulator.giniDelta"), sim: (output.giniAfter - baseline.giniAfter).toFixed(3), base: "\u2014", lower: true, tooltip: "gini" },
  ];
  return (
    <div>
      <ResponsiveTable
        label={t("simulator.compareTable")}
        variant="dark"
        className="w-full text-xs"
      >
        <thead>
          <tr className="border-b border-gray-700 text-gray-400">
            <th className="text-left py-2 font-medium">{t("simulator.compareMetric")}</th>
            <th className="text-right py-2 font-medium">{t("simulator.compareSim")}</th>
            <th className="text-right py-2 font-medium">{t("simulator.compareBaseline")}</th>
            <th className="text-right py-2 font-medium">\u0394</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const simN = parseFloat(r.sim);
            const baseN = parseFloat(r.base);
            const delta = isNaN(simN) || isNaN(baseN) ? "\u2014" : (simN - baseN).toFixed(1);
            const deltaNum = typeof delta === "string" && delta !== "\u2014" ? parseFloat(delta) : 0;
            const improvement = r.lower ? (deltaNum < 0) : (deltaNum > 0);
            const isZero = Math.abs(deltaNum) < 0.01;
            return (
              <tr key={i} className="border-b border-gray-800/50 hover:bg-gray-800/20">
                <td className="py-1.5 text-gray-400">
                  {r.tooltip ? <GlossaryTooltip term={r.tooltip}>{r.label}</GlossaryTooltip> : r.label}
                </td>
                <td className="py-1.5 text-right text-white font-mono">{r.sim}</td>
                <td className="py-1.5 text-right text-gray-500 font-mono">{r.base}</td>
                <td className={`py-1.5 text-right font-mono ${delta === "\u2014" || isZero ? "text-gray-500" : improvement ? "text-green-400" : "text-red-400"}`}>
                  {delta === "\u2014" ? "\u2014" : isZero ? "=" + delta : improvement ? "\u2193" + delta : "\u2191" + delta.replace("-", "")}
                </td>
              </tr>
            );
          })}
        </tbody>
      </ResponsiveTable>
      <p className="text-[10px] text-gray-600 mt-2 italic">{t("simulator.compareNote")}</p>
    </div>
  );
}

// ──────────────────────────────────────────
// COMPOSANT PRINCIPAL
// ──────────────────────────────────────────


// -- SIMULATOR TAB GROUPING --
const SIMULATOR_TABS = [
  { key: "all",       label: { fr: "Tous", en: "All" } },
  { key: "fiscal",    label: { fr: "Fiscalité", en: "Taxation" } },
  { key: "services",  label: { fr: "Services publics", en: "Public Services" } },
  { key: "social",    label: { fr: "Justice sociale", en: "Social Justice" } },
  { key: "territory", label: { fr: "Territoire", en: "Territory" } },
  { key: "culture",   label: { fr: "Culture", en: "Culture" } },
] as const;

export default function SimulatorClient() {
  const { t, locale } = useI18n();

  const [params, setParams] = useState<SimParams>(() => readLS<SimParams>(LS_KEY_PARAMS, { ...DEFAULT_PARAMS }));
  const [activeScenario, setActiveScenario] = useState<ScenarioName>(() => readLS<ScenarioName>(LS_KEY_SCENARIO, "actuel"));
  const [nationalizationServices, setNationalizationServices] = useState<Record<string, number>>(() => {
    const p = readLS<SimParams>(LS_KEY_PARAMS, { ...DEFAULT_PARAMS });
    return p.nationalizationServices ?? {};
  });
  const [immigrationParams, setImmigrationParams] = useState(() => ({ ...DEFAULT_IMMIGRATION }));
  const [workerParams, setWorkerParams] = useState(() => ({ ...DEFAULT_WORKER_EXPLOITATION }));
  const [agricultureParams, setAgricultureParams] = useState(() => ({ ...DEFAULT_AGRICULTURE }));
  const [ecologyParams, setEcologyParams] = useState(() => ({ ...DEFAULT_ECOLOGY }));
  const [digitalParams, setDigitalParams] = useState(() => ({ ...DEFAULT_DIGITAL }));
  const [interprovParams, setInterprovParams] = useState(() => ({ ...DEFAULT_INTERPROVINCIAL }));
  const [crimeParams, setCrimeParams] = useState<CrimeAndPrecarityParams>(() => ({ ...DEFAULT_CRIME_PRECARITY }));
  const [linguisticParams, setLinguisticParams] = useState<LinguisticDiversityParams>(() => ({ ...DEFAULT_LINGUISTIC }));
  const [mediaParams, setMediaParams] = useState(() => ({ ...DEFAULT_MEDIA_DEMOCRACY }));
  const [organizedCrimeParams, setOrganizedCrimeParams] = useState<OrganizedCrimeParams>(() => ({ ...DEFAULT_ORGANIZED_CRIME }));
  const [inheritanceParams, setInheritanceParams] = useState<InheritanceParams>(() => ({ ...DEFAULT_INHERITANCE_PARAMS }));
  const [depolParams, setDepolParams] = useState<DepoliticizationParams>(() => ({ ...DEFAULT_DEPOLITICIZATION }));
  const [csguParams, setCsguParams] = useState<CsguParams>(() => ({ ...DEFAULT_CSGU }));
  const [irpParams, setIrpParams] = useState<IrpParams>(() => ({ ...DEFAULT_IRP }));
  const [iurParams, setIurParams] = useState<IurParams>(() => ({ ...DEFAULT_IUR }));
  const [jgParams, setJgParams] = useState<JobGuaranteeParams>(() => ({ ...DEFAULT_JG }));
  const [housingParams, setHousingParams] = useState<HousingParams>(() => ({ ...DEFAULT_HOUSING }));
  const [spectrumValue, setSpectrumValue] = useState<number>(() => {
    const s = SCENARIOS.find((sc) => sc.name === readLS<ScenarioName>(LS_KEY_SCENARIO, "actuel"));
    return s?.spectrumValue ?? 20;
  });
  const [mode, setMode] = useState<"overview" | "advanced" | "compare">(() => readLS<"overview" | "advanced" | "compare">(LS_KEY_MODE, "overview"));
  const [activeTab, setActiveTab] = useState("all");
  const [customProfile, setCustomProfile] = useState<CitizenProfile>(() => readLS<CitizenProfile>(LS_KEY_PROFILE, { ...CITIZEN_PROFILES.find((p) => p.id === "custom")! }));

  // Persist state to localStorage on change
  useEffect(() => { writeLS(LS_KEY_PARAMS, params); }, [params]);
  useEffect(() => { writeLS(LS_KEY_SCENARIO, activeScenario); }, [activeScenario]);
  useEffect(() => { writeLS(LS_KEY_MODE, mode); }, [mode]);
  useEffect(() => { writeLS(LS_KEY_PROFILE, customProfile); }, [customProfile]);

  const effectiveParams = useMemo(() => ({
    ...params,
    inheritanceTaxRate: inheritanceParams.inheritanceTaxRate,
    nationalizationServices,
  }), [params, nationalizationServices, inheritanceParams.inheritanceTaxRate]);

  const output: SimOutput = useMemo(() => simulate(effectiveParams), [effectiveParams]);
  const baseline: SimOutput = useMemo(() => simulate(DEFAULT_PARAMS), []);

  const applyScenario = useCallback((name: ScenarioName) => {
    const s = SCENARIOS.find((sc) => sc.name === name);
    if (!s) return;
    setActiveScenario(name);
    setSpectrumValue(s.spectrumValue);
    setParams({ ...DEFAULT_PARAMS, ...s.params, communismSpectrum: s.spectrumValue } as SimParams);
  }, []);

  const applySpectrumSlider = useCallback((val: number) => {
    const spectrumParams = applySpectrum(val);
    setActiveScenario("actuel");
    setSpectrumValue(val);
    setParams({ ...DEFAULT_PARAMS, ...spectrumParams, communismSpectrum: val } as SimParams);
    // Bidirectional: set nationalization services based on spectrum
    const co = getDimensionValue("collectiveOwnership", val / 100);
    const newSvc: Record<string, number> = {};
    // Hydro-Québec already nationalized at 100% - always include at current level
    newSvc.energy = 100;
    if (co > 0.15) newSvc.energy = 100;
    if (co > 0.20) newSvc.water = Math.max(50, Math.round((co - 0.15) * 130));
    if (co > 0.25) newSvc.railways = Math.round((co - 0.20) * 130);
    if (co > 0.30) newSvc.transit = Math.round((co - 0.25) * 130);
    if (co > 0.35) newSvc.hospitals = Math.round((co - 0.30) * 150);
    if (co > 0.40) newSvc.pharma = Math.round((co - 0.35) * 150);
    if (co > 0.45) newSvc["digital-infra"] = Math.round((co - 0.40) * 160);
    if (co > 0.50) newSvc["housing-construction"] = Math.round((co - 0.45) * 160);
    if (co > 0.55) newSvc["food-distribution"] = Math.round((co - 0.50) * 160);
    if (co > 0.60) newSvc["ai-public"] = Math.round((co - 0.55) * 160);
    setNationalizationServices(newSvc);
  }, []);

  const updateParam = useCallback(<K extends keyof SimParams>(key: K, val: SimParams[K]) => {
    setActiveScenario("actuel");
    setParams((p) => ({ ...p, [key]: val }));
  }, []);

  const resetToDefaults = useCallback(() => {
    setParams({ ...DEFAULT_PARAMS });
    setActiveScenario("actuel");
    setSpectrumValue(20);
    setMode("overview");
    setCustomProfile({ ...CITIZEN_PROFILES.find((p) => p.id === "custom")! });
    // Reset nationalization: only Hydro-Québec stays (already public)
    setNationalizationServices({ energy: 100 });
    // Reset all sub-panel states
    setImmigrationParams({ ...DEFAULT_IMMIGRATION });
    setWorkerParams({ ...DEFAULT_WORKER_EXPLOITATION });
    setAgricultureParams({ ...DEFAULT_AGRICULTURE });
    setEcologyParams({ ...DEFAULT_ECOLOGY });
    setDigitalParams({ ...DEFAULT_DIGITAL });
    setInterprovParams({ ...DEFAULT_INTERPROVINCIAL });
    setCrimeParams({ ...DEFAULT_CRIME_PRECARITY });
    setLinguisticParams({ ...DEFAULT_LINGUISTIC });
    setMediaParams({ ...DEFAULT_MEDIA_DEMOCRACY });
    setOrganizedCrimeParams({ ...DEFAULT_ORGANIZED_CRIME });
    setInheritanceParams({ ...DEFAULT_INHERITANCE_PARAMS });
    setDepolParams({ ...DEFAULT_DEPOLITICIZATION });
    setHousingParams({ ...DEFAULT_HOUSING });
    if (typeof window !== "undefined") {
      localStorage.removeItem(LS_KEY_PARAMS);
      localStorage.removeItem(LS_KEY_SCENARIO);
      localStorage.removeItem(LS_KEY_MODE);
      localStorage.removeItem(LS_KEY_PROFILE);
    }
  }, []);

  const giniDelta = output.giniAfter - baseline.giniAfter;
  const budgetColor = output.budgetBalance >= 0 ? "green" : "red";
  const povertyDelta = output.povertyRate - baseline.povertyRate;
  const cr = output.citizenResult;

  // ── Couleurs du spectre ──
  const spectrumGradient = `linear-gradient(to right, #dc2626 ${Math.max(0, spectrumValue - 10)}%, #f59e0b ${spectrumValue}%, #22c55e ${Math.min(100, spectrumValue + 10)}%)`;
  const spectrumLabel = spectrumValue <= 20 ? t("simulator.spectrumUltraCapitalist") : spectrumValue <= 40 ? t("simulator.spectrumLiberal") : spectrumValue <= 60 ? t("simulator.spectrumSocialDemocrat") : spectrumValue <= 80 ? t("simulator.spectrumSocialist") : t("simulator.spectrumCommunist");

  // ── RENDU ────────────────────────────────────────

  return (
    <div className="space-y-8">
      {/* ── SPECTRE COMMUNISME ── */}
      <section className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <GlossaryTooltip term="communism">{t("simulator.spectrumTitle")}</GlossaryTooltip>
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {t("simulator.spectrumHint")}
            </p>
          </div>
          <span className="text-sm font-bold tabular-nums" style={{ color: spectrumValue <= 40 ? "#f87171" : spectrumValue <= 60 ? "#fbbf24" : "#4ade80" }}>
            {spectrumValue}% · {spectrumLabel}
          </span>
        </div>

        {/* Slider spectre */}
        <div className="relative">
          <input
            type="range"
            min={0} max={100} step={1}
            value={spectrumValue}
            onChange={(e) => applySpectrumSlider(Number(e.target.value))}
            className="w-full h-3 rounded-full appearance-none cursor-pointer"
            style={{
              background: spectrumGradient,
              accentColor: spectrumValue <= 40 ? "#ef4444" : spectrumValue <= 60 ? "#eab308" : "#22c55e",
            }}
            aria-label={t("simulator.spectrumSliderAria")}
          />

          {/* Marqueurs de scénarios */}
          <div className="relative h-14 sm:h-8 mt-1">
            {SCENARIOS.map((s) => {
              // Alternate between top and bottom row on mobile to avoid overlap
              const isTop = s.spectrumValue <= 50;
              // Clamp edge labels so they do not overflow the 320px viewport.
              const align = s.spectrumValue <= 5 ? "translate-x-0" : s.spectrumValue >= 95 ? "-translate-x-full" : "-translate-x-1/2";
              return (
              <button
                key={s.name}
                onClick={() => applyScenario(s.name)}
                className={`absolute ${align} text-[9px] sm:text-[10px] font-medium transition-all whitespace-nowrap ${
                  activeScenario === s.name
                    ? "text-white"
                    : "text-gray-500 hover:text-gray-300"
                }`}
                style={{ left: `${s.spectrumValue}%`, top: isTop ? 0 : 18 }}
                title={s.description}
              >
                <div className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full mx-auto mb-0.5 ${
                  activeScenario === s.name ? "bg-white" : "bg-gray-600"
                }`} />
                {s.label}
              </button>
            )})}
          </div>
        </div>

        {/* Dimensions du spectre */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {SPECTRUM_DIMENSIONS.map((dim) => {
            const intensity = Math.min(1, spectrumValue / 100 + 0.3);
            return (
              <div key={dim.id} className="text-center text-[10px] text-gray-500">
                <span className="text-xs">{dim.icon}</span>
                <div className="h-1 bg-gray-800 rounded-full mt-0.5 overflow-hidden">
                  <div className="h-full bg-blue-500/60 rounded-full transition-all" style={{ width: `${Math.round(intensity * 100)}%` }} />
                </div>
                <span className="block mt-0.5 truncate">{dim.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── SCÉNARIOS (bookmarks uniquement, plus subtils) ── */}
      <section className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] text-gray-500 uppercase tracking-wider mr-1">{t("simulator.presets")}</span>
          {SCENARIOS.map((s) => (
            <button key={s.name} onClick={() => applyScenario(s.name)}
              className={`px-2 py-1 rounded-full text-[11px] font-medium transition-colors ${
                activeScenario === s.name ? "bg-blue-600 text-white" : "bg-gray-800/50 text-gray-400 hover:text-gray-200 border border-gray-700/50"
              }`}
              title={s.description}
            >{s.label}</button>
          ))}
        </div>
        <button onClick={resetToDefaults}
          className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-gray-800/50 text-gray-400 hover:text-gray-200 border border-gray-700/50 transition-colors"
          title={t("simulator.resetTitle")}>
          ↺ {t("simulator.reset")}
        </button>
      </section>
      {activeScenario !== "actuel" && (
        <p className="text-xs text-gray-500 italic max-w-2xl -mt-6">
          {SCENARIOS.find((s) => s.name === activeScenario)?.description}
        </p>
      )}

      {/* ── TOGGLE SIMPLE / EXPERT ── */}
      <div className="flex flex-wrap gap-2 border-b border-gray-800 pb-2">
        <button onClick={() => setMode("overview")}
          className={`px-2.5 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-t-lg transition-colors ${mode === "overview" ? "bg-gray-800 text-white" : "text-gray-400 hover:text-gray-200"}`}>
          {t("simulator.overview")}
        </button>
        <button onClick={() => setMode("advanced")}
          className={`px-2.5 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-t-lg transition-colors ${mode === "advanced" ? "bg-gray-800 text-white" : "text-gray-400 hover:text-gray-200"}`}>
          {t("simulator.advanced")}
        </button>
        <button onClick={() => setMode("compare")}
          className={`px-2.5 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-t-lg transition-colors ${mode === "compare" ? "bg-gray-800 text-white" : "text-gray-400 hover:text-gray-200"}`}>
          📊 {t("simulator.compare")}
        </button>
      </div>

      {/* ═══════════════════════ MODE SIMPLE ═══════════════════════ */}
      {mode === "overview" && (
        <div className="space-y-8">
          <section>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">{t("simulator.kpis")}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Kpi label={t("simulator.giniAfter")} value={output.giniAfter.toFixed(3)} delta={`${giniDelta >= 0 ? "+" : ""}${giniDelta.toFixed(3)} ${t("simulator.vsActual")}`} color={giniDelta < 0 ? "green" : "red"} tooltipId="gini" />
              <Kpi label={t("simulator.top1")} value={fmtPct(output.top1PctWealth)} delta={`${t("simulator.actual")}: ${fmtPct(baseline.top1PctWealth)}`} color="red" tooltipId="top-one-pct" />
              <Kpi label={t("simulator.taxRevenue")} value={fmtB(output.totalTaxRevenue)} delta={`${t("simulator.vsActual")} ${fmtB(baseline.totalTaxRevenue)}`} color="blue" tooltipId="effective-rate" />
              <Kpi label={t("simulator.budgetBalance")} value={fmtB(output.budgetBalance)} delta={output.budgetBalance >= 0 ? t("simulator.surplus") : t("simulator.deficit")} color={budgetColor} tooltipId="fiscal-federalism" />
              <Kpi label={t("simulator.povertyRate")} value={fmtPct(output.povertyRate)} delta={`${povertyDelta >= 0 ? "+" : ""}${povertyDelta.toFixed(1)} ${t("simulator.pts")}`} color={povertyDelta <= 0 ? "green" : "red"} tooltipId="poverty-rate" />
              <Kpi label={t("simulator.socialSpending")} value={fmtB(output.socialSpending)} color="purple" tooltipId="social-spending" />
              <Kpi label={t("simulator.ubiCost")} value={fmtB(output.ubiCost)} delta={params.ubiAmount > 0 ? `${params.ubiAmount}$/mois` : t("simulator.ubiInactive")} color="teal" tooltipId="ubi" />
              <Kpi label={t("simulator.medianPurchasing")} value={`${fmtMoney(output.medianPurchasingPower)}$`} color="yellow" tooltipId="purchasing-power" />
              <Kpi label={t("simulator.gdpGrowth")} value={fmtPct(output.gdpGrowthEstimate)} delta={t("simulator.dynamicEstimate")} color="blue" tooltipId="gdp" />
              <Kpi label={t("simulator.nationalizations")} value={fmtB(output.nationalizationRevenue)} delta={params.nationalizeHydroQuebec || params.nationalizeBigFiveBanks ? "Hydro+Banques" : t("simulator.none")} color="pink" tooltipId="nationalization" />
              <Kpi label={t("simulator.loopholesRecovered")} value={fmtB(output.loopholeRevenue)} color="green" tooltipId="tax-haven" />
              <Kpi label={t("simulator.capitalFlight")} value={fmtB(output.capitalFlightLoss)} delta={params.capitalControls ? t("simulator.capitalCtrlActive") : t("simulator.capitalCtrlInactive")} color={params.capitalControls ? "green" : "red"} tooltipId="capital-flight" />
            </div>
          </section>

          {/* Graphiques */}
          <section className="grid lg:grid-cols-2 gap-6">
            <div className="min-w-0 bg-gray-900/50 rounded-xl border border-gray-800 p-4">
              <h3 className="text-sm font-semibold text-gray-300 mb-4">{t("simulator.distribution")}</h3>
              <WealthBarChart deciles={output.deciles} />
            </div>
            <div className="min-w-0 bg-gray-900/50 rounded-xl border border-gray-800 p-4">
              <h3 className="text-sm font-semibold text-gray-300 mb-4"><GlossaryTooltip term="gini">{t("simulator.gini")}</GlossaryTooltip></h3>
              <GiniChart before={output.giniBefore} after={output.giniAfter} t={t} />
              <p className="text-xs text-center text-gray-500 mt-4">{t("simulator.giniCaption")}</p>
            </div>
          </section>

          {/* Tableau déciles + Profil côte à côte */}
          <section className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-gray-900/50 rounded-xl border border-gray-800 p-4">
              <h3 className="text-sm font-semibold text-gray-300 mb-3">{t("simulator.decilesTable")}</h3>
              <ResponsiveTable
                label={t("simulator.decilesTable")}
                variant="dark"
                className="w-full text-xs border-collapse"
              >
                <thead>
                  <tr className="bg-gray-800/50 text-gray-400">
                    <th className="text-right p-2"><GlossaryTooltip term="decile">{t("simulator.decile")}</GlossaryTooltip></th>
                    <th className="text-right p-2"><GlossaryTooltip term="wealth-concentration">{t("simulator.wealthShare")}</GlossaryTooltip></th>
                    <th className="text-right p-2">{t("simulator.decileAvgWealth")}</th>
                    <th className="text-right p-2">{t("simulator.decileAvgIncome")}</th>
                    <th className="text-right p-2"><GlossaryTooltip term="effective-rate">{t("simulator.decileEffectiveRate")}</GlossaryTooltip></th>
                  </tr>
                </thead>
                <tbody>
                  {output.deciles.map((d) => (
                    <tr key={d.decile} className="border-b border-gray-800 hover:bg-gray-800/30">
                      <td className={`p-2 font-medium ${d.decile >= 9 ? "text-red-400" : d.decile <= 2 ? "text-green-400" : "text-gray-300"}`}>{d.label}</td>
                      <td className="text-right p-2 tabular-nums">{d.wealthShare.toFixed(1)}%</td>
                      <td className="text-right p-2 tabular-nums">{fmtMoney(d.avgWealth)}$</td>
                      <td className="text-right p-2 tabular-nums">{fmtMoney(d.avgIncome)}$</td>
                      <td className="text-right p-2 tabular-nums">{d.taxBurdenPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </ResponsiveTable>
            </div>

            {/* Profil citoyen simplifié */}
            <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-gray-300 mb-2">{t("simulator.citizenProfile")}</h3>
              <div className="flex flex-wrap gap-1">
                {CITIZEN_PROFILES.filter((p) => p.id !== "custom").map((p) => (
                  <button key={p.id} onClick={() => updateParam("citizenProfileId", p.id)}
                    className={`px-2 py-1 rounded text-xs transition-colors ${params.citizenProfileId === p.id ? "bg-blue-900/60 border border-blue-500/40 text-white" : "bg-gray-800/50 text-gray-400 hover:bg-gray-800 border border-transparent"}`}>
                    {p.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 italic mt-2">{cr.profile.description}</p>
                <p className="text-xs text-gray-500 mt-2">{t("simulator.profilePreview").replace("{income}", fmtMoney(cr.profile.income)).replace("{wealth}", fmtMoney(cr.profile.netWorth))}</p>
                <div className="mt-2 space-y-1 text-xs text-gray-400">
                <p>{t("simulator.profileIncome")} : <span className="text-white font-mono">{fmtMoney(cr.profile.income)}$</span></p>
                <p>{t("simulator.profileNetWorth")} : <span className="text-white font-mono">{fmtMoney(cr.profile.netWorth)}$</span></p>
              </div>
              <div className="mt-3 space-y-2 border-t border-gray-800 pt-3">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{t("simulator.citizenResult")}</h4>
                <Kpi label={t("simulator.profileIncomeTax")} value={`${fmtMoney(cr.incomeTax)}$`} delta={`${cr.effectiveTaxRate}% ${t("simulator.profileEffectiveRate")}`} color="blue" tooltipId="effective-rate" />
                <Kpi label={t("simulator.profileWealthTax")} value={cr.wealthTax > 0 ? `${fmtMoney(cr.wealthTax)}$` : "0$"} color="yellow" tooltipId="wealth-tax" />
                <Kpi label={t("simulator.profileUBI")} value={cr.ubiReceived > 0 ? `+${fmtMoney(cr.ubiReceived)}$` : t("simulator.ubiInactive")} color={cr.ubiReceived > 0 ? "green" : "red"} tooltipId="ubi" />
                <Kpi label={t("simulator.profileNet")} value={`${fmtMoney(cr.netDisposable)}$`} color="teal" tooltipId="purchasing-power" />
                {params.inheritanceTaxRate > 0 && <Kpi label={t("simulator.profileInheritance")} value={`${fmtMoney(cr.inheritanceTaxLiability)}$`} color="purple" tooltipId="inheritance-tax" />}
              </div>
              {output.rentControlSavings > 0 && (
                <p className="text-xs text-green-400 mt-2">
                  💰 {t("simulator.renterSavings")} : <strong>{output.rentControlSavings}$/an</strong>
                  {output.socialHousingUnits > 0 && <> · <strong>{output.socialHousingUnits.toLocaleString()}</strong> {t("simulator.socialHousingUnits")}</>}
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {/* ═══════════════════════ MODE EXPERT ═══════════════════════ */}
      
          {/* -- TAB BAR -- */}
          <nav className="flex flex-wrap gap-1.5 mt-3" role="tablist" aria-label={t("simulator.filterModules")}>
            {SIMULATOR_TABS.map((tab) => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue/40 ${
                  activeTab === tab.key
                    ? "bg-royal-blue text-white"
                    : "bg-gray-800/80 text-gray-400 hover:text-gray-200 hover:bg-gray-700"
                }`}
              >
                {locale === "fr" ? tab.label.fr : tab.label.en}
              </button>
            ))}
          </nav>
{mode === "advanced" && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Gauche - Paliers + Curseurs sociaux */}
            <div className="space-y-6">
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4">
                <h3 className="text-sm font-semibold text-blue-300 mb-3">{t("simulator.incomeTaxBrackets")}</h3>
                <IncomeBracketEditor brackets={params.incomeTaxBrackets} onChange={(b) => updateParam("incomeTaxBrackets", b)} />
              </div>
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4">
                <h3 className="text-sm font-semibold text-yellow-300 mb-3">{t("simulator.wealthTaxBrackets")}</h3>
                <WealthBracketEditor brackets={params.wealthTaxBrackets} onChange={(b) => updateParam("wealthTaxBrackets", b)} />
              </div>
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 space-y-3">
                <h3 className="text-sm font-semibold text-green-300 mb-3">{t("simulator.socialRedistribution")}</h3>
                <Slider label={t("simulator.ubiDividend")} value={params.ubiAmount} min={0} max={3000} step={50} unit="$/mois" onChange={(v) => updateParam("ubiAmount", v)} />
                <Slider label={t("simulator.minimumWage")} value={params.minimumWage} min={10} max={30} step={0.25} unit="$/h" onChange={(v) => updateParam("minimumWage", v)} />
                <Slider label={t("simulator.socialSpending")} value={params.socialSpendingPct} min={20} max={85} step={1} unit="% budget" onChange={(v) => updateParam("socialSpendingPct", v)} />
                <Slider label={t("simulator.resourceRoyalties")} value={params.resourceRoyaltyRate} min={0} max={75} step={1} unit="%" onChange={(v) => updateParam("resourceRoyaltyRate", v)} />
                <Slider label={t("simulator.corporateTaxRate")} value={params.corporateTaxRate} min={10} max={50} step={0.5} unit="%" onChange={(v) => updateParam("corporateTaxRate", v)} />
                <Slider label={t("simulator.capitalGainsInclusion")} value={params.capitalGainsInclusionRate} min={0} max={100} step={5} unit="%" onChange={(v) => updateParam("capitalGainsInclusionRate", v)} />
              </div>
            </div>

            {/* Droite - Toggles */}
            <div className="space-y-4">
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 space-y-2">
                <h3 className="text-sm font-semibold text-teal-300 mb-2">{t("simulator.dynamicModel")}</h3>
                <Toggle label={t("simulator.toggleDynamic")} value={params.dynamicModel} onChange={(v) => updateParam("dynamicModel", v)} hint={t("simulator.toggleDynamicHint")} />
                {params.dynamicModel && (
                  <div className="pl-4 border-l border-gray-700 space-y-2 mt-2">
                    <Slider label={t("simulator.lafferElasticity")} value={params.lafferElasticity} min={0} max={1} step={0.05} onChange={(v) => updateParam("lafferElasticity", v)} />
                    <Slider label={t("simulator.capitalFlightElasticity")} value={params.capitalFlightElasticity} min={0} max={1} step={0.05} onChange={(v) => updateParam("capitalFlightElasticity", v)} />
                  </div>
                )}
              </div>
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 space-y-2">
                <h3 className="text-sm font-semibold text-orange-300 mb-2">{t("simulator.capitalControls")}</h3>
                <Toggle label={t("simulator.toggleCapitalControls")} value={params.capitalControls} onChange={(v) => updateParam("capitalControls", v)} hint={t("simulator.toggleCapitalControlsHint")} />
              </div>
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 space-y-2">
                <h3 className="text-sm font-semibold text-pink-300 mb-2">{t("simulator.nationalizationsSection")}</h3>
                <Toggle label={t("simulator.nationalizeHQ")} value={params.nationalizeHydroQuebec} onChange={(v) => updateParam("nationalizeHydroQuebec", v)} hint={t("simulator.nationalizeHQHint")} />
                {params.nationalizeHydroQuebec && (
                  <Slider label={t("simulator.dividendCaptured")} value={params.hydroQuebecDividendPct} min={50} max={100} step={5} unit="%" onChange={(v) => updateParam("hydroQuebecDividendPct", v)} />
                )}
                <Toggle label={t("simulator.nationalizeBanks")} value={params.nationalizeBigFiveBanks} onChange={(v) => updateParam("nationalizeBigFiveBanks", v)} hint={t("simulator.nationalizeBanksHint")} />
                {params.nationalizeBigFiveBanks && (
                  <Slider label={t("simulator.capitalizationSeized")} value={params.bankNationalizationShare} min={10} max={100} step={5} unit="%" onChange={(v) => updateParam("bankNationalizationShare", v)} />
                )}
              </div>
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 space-y-1.5">
                <h3 className="text-sm font-semibold text-red-300 mb-2">{t("simulator.loopholesSection")}</h3>
                <Toggle label={t("simulator.closeTrusts")} value={params.closeTrustLoophole} onChange={(v) => updateParam("closeTrustLoophole", v)} hint={t("simulator.closeTrustsHint")} />
                <Toggle label={t("simulator.beneficialRegistry")} value={params.beneficialOwnershipRegistry} onChange={(v) => updateParam("beneficialOwnershipRegistry", v)} hint={t("simulator.beneficialRegistryHint")} />
                <Toggle label={t("simulator.closeOffshore")} value={params.closeOffshoreLoophole} onChange={(v) => updateParam("closeOffshoreLoophole", v)} hint={t("simulator.closeOffshoreHint")} />
                <Toggle label={t("simulator.taxArtCollections")} value={params.closeArtCollectiblesLoophole} onChange={(v) => updateParam("closeArtCollectiblesLoophole", v)} hint={t("simulator.taxArtCollectionsHint")} />
                <Toggle label={t("simulator.exemptPrimaryResidence")} value={params.primaryResidenceTaxExemption} onChange={(v) => updateParam("primaryResidenceTaxExemption", v)} hint={t("simulator.exemptPrimaryResidenceHint")} />
                <Slider label={t("simulator.inheritanceTax")} value={params.inheritanceTaxRate} min={0} max={50} step={1} unit="%" onChange={(v) => updateParam("inheritanceTaxRate", v)} hint={t("simulator.inheritanceTaxHint")} />
                <Slider label={t("simulator.exitTax")} value={params.exitTaxRate} min={0} max={40} step={1} unit="%" onChange={(v) => updateParam("exitTaxRate", v)} hint={t("simulator.exitTaxHint")} />
              </div>
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 space-y-2">
                <h3 className="text-sm font-semibold text-indigo-300 mb-2">{t("simulator.rentControlSection")}</h3>
                <Toggle label={t("simulator.toggleRentControl")} value={params.rentControl} onChange={(v) => updateParam("rentControl", v)} hint={t("simulator.toggleRentControlHint")} />
                {params.rentControl && (
                  <div className="pl-4 border-l border-gray-700 space-y-2 mt-2">
                    <Slider label={t("simulator.rentCap")} value={params.rentControlCapPct} min={0.5} max={5} step={0.25} unit="%" onChange={(v) => updateParam("rentControlCapPct", v)} hint={t("simulator.rentCapHint")} />
                    <Toggle label={t("simulator.vacancyDecontrol")} value={params.vacancyDecontrol} onChange={(v) => updateParam("vacancyDecontrol", v)} hint={t("simulator.vacancyDecontrolHint")} />
                    <Toggle label={t("simulator.rentRegistry")} value={params.rentRegistry} onChange={(v) => updateParam("rentRegistry", v)} hint={t("simulator.rentRegistryHint")} />
                    <Toggle label={t("simulator.expropriateAirbnb")} value={params.expropriateAirbnbConversion} onChange={(v) => updateParam("expropriateAirbnbConversion", v)} hint={t("simulator.expropriateAirbnbHint")} />
                  </div>
                )}
                {output.rentControlSavings > 0 && (
                  <p className="text-xs text-green-400 mt-2">
                    💰 {t("simulator.renterAvgSavings")} : <strong>{output.rentControlSavings}$/an</strong>
                    {output.socialHousingUnits > 0 && <> · <strong>{output.socialHousingUnits.toLocaleString()}</strong> {t("simulator.socialHousingUnitsCreated")}</>}
                  </p>
                )}
              </div>
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 space-y-3">
                <div className="flex items-center gap-2 mb-1">
                  <GlossaryTooltip term="decile"><h3 className="text-sm font-semibold text-gray-300" title={t("simulator.customizeProfileHint")}>{t("simulator.customizeProfile")}</h3></GlossaryTooltip>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Slider label={t("simulator.profileIncome")} value={customProfile.income} min={0} max={2_000_000} step={1000} unit="$" onChange={(v) => setCustomProfile((p) => ({ ...p, income: v }))} tooltipId="gross-income" />
                  <Slider label={t("simulator.profileNetWorth")} value={customProfile.netWorth} min={0} max={50_000_000} step={5000} unit="$" onChange={(v) => setCustomProfile((p) => ({ ...p, netWorth: v }))} tooltipId="wealth-concentration" />
                  <Slider label={t("simulator.profileAge")} value={customProfile.age} min={18} max={100} step={1} onChange={(v) => setCustomProfile((p) => ({ ...p, age: v }))} />
                  <Slider label={t("simulator.profileDeps")} value={customProfile.dependents} min={0} max={8} step={1} onChange={(v) => setCustomProfile((p) => ({ ...p, dependents: v }))} />
                  <Slider label={t("simulator.profileResidence")} value={customProfile.primaryResidence} min={0} max={10_000_000} step={10000} unit="$" onChange={(v) => setCustomProfile((p) => ({ ...p, primaryResidence: v }))} />
                  <Slider label={t("simulator.profileRRSP")} value={customProfile.rrspTfsa} min={0} max={2_000_000} step={5000} unit="$" onChange={(v) => setCustomProfile((p) => ({ ...p, rrspTfsa: v }))} />
                  <Slider label={t("simulator.profileOffshore")} value={customProfile.offshorePct} min={0} max={100} step={1} unit="%" onChange={(v) => setCustomProfile((p) => ({ ...p, offshorePct: v }))} tooltipId="tax-haven" />
                </div>
                <p className="text-xs text-gray-500 italic">{t("simulator.customNote")}</p>
                <button onClick={() => {
                  const idx = CITIZEN_PROFILES.findIndex((p) => p.id === "custom");
                  if (idx >= 0) CITIZEN_PROFILES[idx] = customProfile;
                  updateParam("citizenProfileId", "custom");
                  // Auto-scroll to citizen result section
                  setTimeout(() => {
                    const el = document.getElementById("citizen-result-section");
                    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                  }, 50);
                }}
                className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-lg font-medium transition-colors">
                  {t("simulator.applyProfile")}
                </button>
                
              </div>
            </div>
          </div>

          {(activeTab === "all" || activeTab === "nationalization") && (<>
{/* ── PANEL NATIONALISATIONS ÉTENDU ── */}
          <NationalizationPanel
            activeServices={nationalizationServices}
            onChange={(svc) => {
              setNationalizationServices(svc);
              // Bidirectional: estimate spectrum from nationalization intensity
              const entries = Object.entries(svc).filter(([, v]) => v > 0);
              const activeCount = entries.length;
              if (activeCount > 0) {
                const avgShare = entries.reduce((a, [, v]) => a + v, 0) / activeCount;
                // More realistic mapping: each service with high share adds more
                // Reference: 6 services at 80%+ = ~70 spectrum, 10 services at 80%+ = ~85
                const estSpectrum = Math.round(25 + (avgShare / 100) * 45 + activeCount * 3.5);
                setSpectrumValue(clamp(estSpectrum, 15, 95));
                setActiveScenario("actuel");
              } else {
                setSpectrumValue(20);
                setActiveScenario("actuel");
              }
            }}
          />

          
</>)}{(activeTab === "all" || activeTab === "immigration") && (<>
{/* ── IMMIGRATION ── */}
          <ImmigrationPanel
            params={immigrationParams}
            onChange={setImmigrationParams}
          />

          
</>)}{(activeTab === "all" || activeTab === "worker") && (<>
{/* ── EXPLOITATION TRAVAILLEURS ── */}
          <WorkerExploitationPanel
            params={workerParams}
            onChange={setWorkerParams}
          />

          
</>)}{(activeTab === "all" || activeTab === "agriculture") && (<>
{/* ── AGRICULTURE ── */}
          <AgriculturePanel
            params={agricultureParams}
            onChange={setAgricultureParams}
          />

          
</>)}{(activeTab === "all" || activeTab === "ecology") && (<>
{/* ── ÉCOLOGIE ── */}
          <EcologyPanel
            params={ecologyParams}
            onChange={setEcologyParams}
          />

          
</>)}{(activeTab === "all" || activeTab === "digital") && (<>
{/* ── SOUVERAINETÉ NUMÉRIQUE ── */}
          <DigitalSovereigntyPanel
            params={digitalParams}
            onChange={setDigitalParams}
          />

          
</>)}{(activeTab === "all" || activeTab === "interprovincial") && (<>
{/* ── INTERPROVINCIAL ── */}
          <InterprovincialPanel
            params={interprovParams}
            onChange={setInterprovParams}
          />

          
</>)}{(activeTab === "all" || activeTab === "crimeprecarity") && (<>
{/* ── CRIME & PRÉCARITÉ ── */}
          <CrimeAndPrecarityPanel
            params={crimeParams}
            onChange={setCrimeParams}
          />

          
</>)}{(activeTab === "all" || activeTab === "linguistic") && (<>
{/* ── DIVERSITÉ LINGUISTIQUE ── */}
          <LinguisticDiversityPanel
            params={linguisticParams}
            onChange={setLinguisticParams}
          />

          
</>)}{(activeTab === "all" || activeTab === "mediademocracy") && (<>
{/* ── MÉDIAS & DÉMOCRATIE ── */}
          <MediaDemocracyPanel
            params={mediaParams}
            onChange={setMediaParams}
          />
</>)}{(activeTab === "all" || activeTab === "organizedcrime") && (<>

          <OrganizedCrimePanel
            params={organizedCrimeParams}
            onChange={setOrganizedCrimeParams}
          />
</>)}{(activeTab === "all" || activeTab === "inheritance") && (<>

          <InheritancePanel
            params={inheritanceParams}
            onChange={setInheritanceParams}
          />
</>)}{(activeTab === "all" || activeTab === "wealthtaxmyths") && (<>

          <WealthTaxMythsPanel />
</>)}{(activeTab === "all" || activeTab === "depoliticization") && (<>

          <DepoliticizationPanel
            params={depolParams}
            onChange={setDepolParams}
          />
          
</>)}{(activeTab === "all" || activeTab === "csgu") && (<>
{/* ── CSGU ── */}
          <CsguPanel
            params={csguParams}
            onChange={setCsguParams}
          />

          
</>)}{(activeTab === "all" || activeTab === "irp") && (<>
{/* ── IRP ── */}
          <IrpPanel
            params={irpParams}
            onChange={setIrpParams}
          />

          
</>)}{(activeTab === "all" || activeTab === "iur") && (<>
{/* ── IUR ── */}
          <IurPanel
            params={iurParams}
            onChange={setIurParams}
          />

          
</>)}{(activeTab === "all" || activeTab === "jobguarantee") && (<>
{/* ── JOB GUARANTEE ── */}
          <JobGuaranteePanel
            params={jgParams}
            onChange={setJgParams}
          />
        
</>)}{(activeTab === "all" || activeTab === "housing") && (<>
{/* ── LOGEMENT ── */}
          <HousingPanel
            params={housingParams}
            onChange={setHousingParams}
          />
</>)}</div>
      )}

      {/* ═══════════════════════ MODE COMPARAISON ═══════════════════════ */}
      {mode === "compare" && (
        <div className="space-y-4">
          <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden">
            <div className="h-0.5 bg-gradient-to-r from-cyan-500 to-purple-500" />
            <div className="p-4">
              <h2 className="text-sm font-semibold text-gray-300 mb-4">{t("simulator.compareTitle")}</h2>
              <ComparisonTable output={output} baseline={baseline} t={t} />
            </div>
          </div>
        </div>
      )}

      {/* ── FOOTER MÉTHODOLOGIE ── */}
      <footer className="text-xs text-gray-500 space-y-1 border-t border-gray-800 pt-4">
        <p><strong>{t("simulator.sourcesLabel")}</strong> : {t("simulator.sourcesText")}</p>
        <p><strong>{t("simulator.methodologyLabel")}</strong> : {t("simulator.methodologyText")}</p>
        <p className="text-gray-600">
          <GlossaryTooltip term="gdp-critique">
            <strong>{t("simulator.unitLegend")}</strong>
          </GlossaryTooltip>
          : G$ = milliard de dollars · B$ = billion (milliard de milliards) · k$ = millier · Mt = mégatonne · Δ = variation
        </p>
        <p className="text-[10px] text-gray-600 mt-1">
          {t("simulator.spectrumNote")}
        </p>
      </footer>
    </div>
  );
}