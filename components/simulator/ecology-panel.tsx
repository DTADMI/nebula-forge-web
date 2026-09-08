"use client";

import { useMemo, useState } from "react";
import { simulateEcology, ECOLOGY_STATS, type EcologyOutput, DEFAULT_ECOLOGY } from "@/lib/simulator/ecology";
import { useI18n } from "@/lib/i18n";
import GlossaryTooltip from "@/components/ui/glossary-tooltip";

const fmtK = (n: number) => `${n.toFixed(0)}k`;
const fmtPct = (n: number) => `${n.toFixed(1)}%`;

function ToggleRow({ label, value, onChange, hint }: {
  label: string; value: boolean; onChange: (v: boolean) => void; hint?: string;
}) {
  return (
    <div className="flex items-start justify-between py-1.5 gap-2">
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-300 min-w-0 break-words">{label}</p>
        {hint && <p className="text-[10px] text-gray-500">{hint}</p>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative inline-flex h-4 w-8 shrink-0 items-center rounded-full transition-colors ${value ? "bg-green-600" : "bg-gray-600"}`}
        role="switch" aria-checked={value} aria-label={label}
      >
        <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${value ? "translate-x-3.5" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

interface EcologyPanelProps {
  params: typeof DEFAULT_ECOLOGY;
  onChange: (p: typeof DEFAULT_ECOLOGY) => void;
}

export default function EcologyPanel({ params, onChange }: EcologyPanelProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [subTab, setSubTab] = useState<"params" | "stats">("params");

  const output: EcologyOutput = useMemo(() => simulateEcology(params), [params]);

  const activeCount = [
    params.accelerateHydroExpansion, params.geothermalProgram, params.solarRooftopProgram,
    params.buildingRetrofitProgram, params.buildingCodeEnergyStrict,
    params.freePublicTransit, params.bikeInfrastructure, params.railElectrification,
    params.evMandateTarget,
    params.waterConstitutionalProtection, params.banWaterBottlingPrivate,
    params.peatlandRestoration, params.circularEconomyMandate,
    params.rightToRepair, params.depositReturnExpansion, params.plasticReductionTarget,
  ].filter(Boolean).length;

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <button onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left">
        <div className="flex items-center gap-2">
          <span className="text-lg">🌿</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300"><GlossaryTooltip term="ecological-transition">{t("simulator.ecologyPanel")}</GlossaryTooltip></h3>
            <p className="text-xs text-gray-500">
              {activeCount > 0 ? t("simulator.ecoActiveCount").replace("{count}", String(activeCount)) : t("simulator.ecoInactive")}
            </p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {activeCount > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <div className="bg-green-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.ecoGHG")}</p>
                <p className="text-sm font-bold text-green-300">-{output.ghgReduction} Mt</p>
              </div>
              <div className="bg-blue-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.ecoTrajectory")}</p>
                <p className="text-sm font-bold text-blue-300">{fmtPct(output.trajectory2030)}</p>
              </div>
              <div className="bg-yellow-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.ecoJobs")}</p>
                <p className="text-sm font-bold text-yellow-300">{fmtK(output.greenJobsCreated)}</p>
              </div>
            </div>
          )}

          <div className="flex gap-1 border-b border-gray-800 pb-2">
            <button onClick={() => setSubTab("params")}
              className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "params" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>
              {t("simulator.ecoReforms")}
            </button>
            <button onClick={() => setSubTab("stats")}
              className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "stats" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>
              {t("simulator.ecoStats")}
            </button>
          </div>

          {subTab === "params" && (
            <div className="space-y-3">
              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-yellow-400 uppercase tracking-wider">⚡ {t("simulator.ecoEnergy")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.ecoHydroExpand")} value={params.accelerateHydroExpansion} onChange={(v) => onChange({ ...params, accelerateHydroExpansion: v })} hint={t("simulator.ecoHydroExpandHint")} />
                  <ToggleRow label={t("simulator.ecoGeothermal")} value={params.geothermalProgram} onChange={(v) => onChange({ ...params, geothermalProgram: v })} hint={t("simulator.ecoGeothermalHint")} />
                  <ToggleRow label={t("simulator.ecoSolar")} value={params.solarRooftopProgram} onChange={(v) => onChange({ ...params, solarRooftopProgram: v })} hint={t("simulator.ecoSolarHint")} />
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-orange-400 uppercase tracking-wider">🏢 {t("simulator.ecoBuildings")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.ecoRetrofit")} value={params.buildingRetrofitProgram} onChange={(v) => onChange({ ...params, buildingRetrofitProgram: v })} hint={t("simulator.ecoRetrofitHint")} />
                  <ToggleRow label={t("simulator.ecoNetZero")} value={params.buildingCodeEnergyStrict} onChange={(v) => onChange({ ...params, buildingCodeEnergyStrict: v })} hint={t("simulator.ecoNetZeroHint")} />
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider">🚆 {t("simulator.ecoMobility")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.ecoFreeTransit")} value={params.freePublicTransit} onChange={(v) => onChange({ ...params, freePublicTransit: v })} hint={t("simulator.ecoFreeTransitHint")} />
                  <ToggleRow label={t("simulator.ecoBike")} value={params.bikeInfrastructure} onChange={(v) => onChange({ ...params, bikeInfrastructure: v })} hint={t("simulator.ecoBikeHint")} />
                  <ToggleRow label={t("simulator.ecoRail")} value={params.railElectrification} onChange={(v) => onChange({ ...params, railElectrification: v })} hint={t("simulator.ecoRailHint")} />
                  <ToggleRow label={t("simulator.ecoEV")} value={params.evMandateTarget} onChange={(v) => onChange({ ...params, evMandateTarget: v })} hint={t("simulator.ecoEVHint")} />
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">💧 {t("simulator.ecoWater")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.ecoWaterConst")} value={params.waterConstitutionalProtection} onChange={(v) => onChange({ ...params, waterConstitutionalProtection: v })} hint={t("simulator.ecoWaterConstHint")} />
                  <ToggleRow label={t("simulator.ecoWaterBottle")} value={params.banWaterBottlingPrivate} onChange={(v) => onChange({ ...params, banWaterBottlingPrivate: v })} hint={t("simulator.ecoWaterBottleHint")} />
                </div>
              </div>
            </div>
          )}

          {subTab === "stats" && (
            <div className="space-y-2">
              {ECOLOGY_STATS.map((stat, i) => (
                <div key={i} className="flex items-start gap-2 bg-gray-800/30 rounded-lg p-2">
                  <span className="text-lg shrink-0">{stat.icon}</span>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-300">{stat.label}</p>
                    <p className="text-sm font-bold text-white">{stat.value}</p>
                    <p className="text-[10px] text-gray-500">{stat.source}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export { DEFAULT_ECOLOGY };