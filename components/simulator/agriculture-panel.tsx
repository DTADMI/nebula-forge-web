"use client";

import { useMemo, useState } from "react";
import { simulateAgriculture, FOOD_SYSTEM_STATS, type AgricultureOutput, DEFAULT_AGRICULTURE } from "@/lib/simulator/agriculture";
import { useI18n } from "@/lib/i18n";
import GlossaryTooltip from "@/components/ui/glossary-tooltip";

const fmtB = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}B` : `${n.toFixed(1)}G`);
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

interface AgriculturePanelProps {
  params: typeof DEFAULT_AGRICULTURE;
  onChange: (p: typeof DEFAULT_AGRICULTURE) => void;
}

export default function AgriculturePanel({ params, onChange }: AgriculturePanelProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [subTab, setSubTab] = useState<"params" | "stats">("params");

  const output: AgricultureOutput = useMemo(() => simulateAgriculture(params), [params]);

  const activeRefCount = [
    params.agroecologyTransition, params.localFoodInfrastructure,
    params.farmToSchoolProgram, params.publicFoodProcurement,
    params.cooperativeConversionSupport, params.beginningFarmerProgram,
    params.farmlandPublicAcquisition, params.landSpeculationTax,
    params.seedSovereignty, params.gmoRestrictions,
    params.supplyManagementReform,
  ].filter(Boolean).length;

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🌾</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300">
              <GlossaryTooltip term="food-sovereignty">{t("simulator.agriPanel")}</GlossaryTooltip>
            </h3>
            <p className="text-xs text-gray-500">
              {activeRefCount > 0
                ? t("simulator.agriActiveCount").replace("{count}", String(activeRefCount))
                : t("simulator.agriInactive")}
            </p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {/* Impact summary */}
          {activeRefCount > 0 && (
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-green-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.agriSelfSuff")}</p>
                <p className="text-sm font-bold text-green-300">+{fmtPct(output.foodSelfSufficiencyGain)}</p>
              </div>
              <div className="bg-teal-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.agriCO2")}</p>
                <p className="text-sm font-bold text-teal-300">{output.co2Reduction} Mt</p>
              </div>
              <div className="bg-yellow-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.agriJobs")}</p>
                <p className="text-sm font-bold text-yellow-300">{fmtK(output.ruralJobsCreated)}</p>
              </div>
              <div className="bg-blue-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.agriIncome")}</p>
                <p className="text-sm font-bold text-blue-300">+{fmtB(output.farmRevenueIncrease)}</p>
              </div>
              <div className="bg-purple-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.agriBiodiv")}</p>
                <p className="text-sm font-bold text-purple-300">{fmtPct(output.biodiversityScore)}</p>
              </div>
              <div className="bg-pink-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.agriPrice")}</p>
                <p className="text-sm font-bold text-pink-300">-{fmtPct(output.foodPriceReduction)}</p>
              </div>
            </div>
          )}

          {/* Sub-tabs */}
          <div className="flex gap-1 border-b border-gray-800 pb-2">
            <button onClick={() => setSubTab("params")}
              className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "params" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>
              {t("simulator.agriReforms")}
            </button>
            <button onClick={() => setSubTab("stats")}
              className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "stats" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>
              {t("simulator.agriStats")}
            </button>
          </div>

          {subTab === "params" && (
            <div className="space-y-3">
              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-green-400 uppercase tracking-wider">🌱 {t("simulator.agriAgroecology")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.agriTransition")} value={params.agroecologyTransition} onChange={(v) => onChange({ ...params, agroecologyTransition: v })} hint={t("simulator.agriTransitionHint")} />
                  {params.agroecologyTransition && (
                    <div className="flex items-center justify-between text-xs pl-1 mt-1">
                      <span className="text-gray-400">{t("simulator.agriSubsidy")}</span>
                      <span className="text-gray-300 font-mono">{params.agroecologySubsidy} G$</span>
                    </div>
                  )}
                  <ToggleRow label={t("simulator.agriPesticides")} value={params.pesticideReductionTarget > 30} onChange={(v) => onChange({ ...params, pesticideReductionTarget: v ? 50 : 0 })} hint={t("simulator.agriPesticidesHint")} />
                  <ToggleRow label={t("simulator.agriOrganic")} value={params.organicFarmingTarget > 15} onChange={(v) => onChange({ ...params, organicFarmingTarget: v ? 20 : 4.2 })} hint={t("simulator.agriOrganicHint")} />
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-yellow-400 uppercase tracking-wider">🥕 {t("simulator.agriLocalFood")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.agriInfra")} value={params.localFoodInfrastructure} onChange={(v) => onChange({ ...params, localFoodInfrastructure: v })} hint={t("simulator.agriInfraHint")} />
                  <ToggleRow label={t("simulator.agriFarmSchool")} value={params.farmToSchoolProgram} onChange={(v) => onChange({ ...params, farmToSchoolProgram: v })} hint={t("simulator.agriFarmSchoolHint")} />
                  <ToggleRow label={t("simulator.agriPublicProc")} value={params.publicFoodProcurement} onChange={(v) => onChange({ ...params, publicFoodProcurement: v })} hint={t("simulator.agriPublicProcHint")} />
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-orange-400 uppercase tracking-wider">🏘️ {t("simulator.agriLand")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.agriFarmland")} value={params.farmlandPublicAcquisition} onChange={(v) => onChange({ ...params, farmlandPublicAcquisition: v })} hint={t("simulator.agriFarmlandHint")} />
                  <ToggleRow label={t("simulator.agriCoopConv")} value={params.cooperativeConversionSupport} onChange={(v) => onChange({ ...params, cooperativeConversionSupport: v })} hint={t("simulator.agriCoopConvHint")} />
                  <ToggleRow label={t("simulator.agriNewFarmers")} value={params.beginningFarmerProgram} onChange={(v) => onChange({ ...params, beginningFarmerProgram: v })} hint={t("simulator.agriNewFarmersHint")} />
                  <ToggleRow label={t("simulator.agriSpecTax")} value={params.landSpeculationTax} onChange={(v) => onChange({ ...params, landSpeculationTax: v })} hint={t("simulator.agriSpecTaxHint")} />
                </div>
              </div>
            </div>
          )}

          {subTab === "stats" && (
            <div className="space-y-2">
              {FOOD_SYSTEM_STATS.map((stat, i) => (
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

export { DEFAULT_AGRICULTURE };