"use client";

import { useMemo, useState } from "react";
import { simulateHousing, HOUSING_STATS, DEFAULT_HOUSING, type HousingOutput } from "@/lib/simulator/housing";
import { useI18n } from "@/lib/i18n";

const fmtG = (n: number) => `${n.toFixed(1)}G$`;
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

interface HousingPanelProps {
  params: typeof DEFAULT_HOUSING;
  onChange: (p: typeof DEFAULT_HOUSING) => void;
}

export default function HousingPanel({ params, onChange }: HousingPanelProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [subTab, setSubTab] = useState<"params" | "stats">("params");

  const output: HousingOutput = useMemo(() => simulateHousing(params), [params]);

  const activeCount = [
    params.vacancyTaxEnabled, params.progressiveMultiHomeTax, params.tenantBuyoutEnabled,
    params.landBankEnabled, params.requisitionEnabled, params.preemptionEnabled,
    params.referencePricesEnabled, params.publicRenovation, params.publicConstruction,
  ].filter(Boolean).length;

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🏠</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300">{t("simulator.housingPanel")}</h3>
            <p className="text-xs text-gray-500">
              {activeCount > 0 ? t("simulator.housingActive").replace("{count}", String(activeCount)) : t("simulator.housingInactive")}
            </p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {activeCount > 0 && (
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-green-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.housingRevenue")}</p>
                <p className="text-sm font-bold text-green-300">+{fmtG(output.revenueRecovered)}</p>
              </div>
              <div className="bg-blue-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.housingUnits")}</p>
                <p className="text-sm font-bold text-blue-300">{fmtK(output.vacantUnitsReturned)}</p>
              </div>
              <div className="bg-purple-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.housingSocial")}</p>
                <p className="text-sm font-bold text-purple-300">{fmtK(output.newSocialHousing)}</p>
              </div>
              <div className="bg-yellow-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.housingAfford")}</p>
                <p className="text-sm font-bold text-yellow-300">-{fmtPct(output.affordabilityGainPct)}</p>
              </div>
              <div className="bg-pink-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.housingOwners")}</p>
                <p className="text-sm font-bold text-pink-300">{fmtK(output.tenantOwners)}</p>
              </div>
              <div className="bg-teal-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.housingJobs")}</p>
                <p className="text-sm font-bold text-teal-300">{fmtK(output.jobsCreated)}</p>
              </div>
            </div>
          )}

          <div className="flex gap-1 border-b border-gray-800 pb-2">
            <button onClick={() => setSubTab("params")} className={`px-3 py-1 text-xs rounded-t ${subTab === "params" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>
              {t("simulator.housingReforms")}
            </button>
            <button onClick={() => setSubTab("stats")} className={`px-3 py-1 text-xs rounded-t ${subTab === "stats" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>
              {t("simulator.housingStats")}
            </button>
          </div>

          {subTab === "params" && (
            <div className="space-y-3">
              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-green-400 uppercase tracking-wider">💰 {t("simulator.housingDrain")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.housingVacancy")} value={params.vacancyTaxEnabled} onChange={(v) => onChange({ ...params, vacancyTaxEnabled: v })} hint={t("simulator.housingVacancyHint")} />
                  <ToggleRow label={t("simulator.housingMultiTax")} value={params.progressiveMultiHomeTax} onChange={(v) => onChange({ ...params, progressiveMultiHomeTax: v })} hint={t("simulator.housingMultiTaxHint")} />
                  <ToggleRow label={t("simulator.housingRefPrices")} value={params.referencePricesEnabled} onChange={(v) => onChange({ ...params, referencePricesEnabled: v })} hint={t("simulator.housingRefPricesHint")} />
                </div>
              </div>
              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">🔑 {t("simulator.housingOwn")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.housingBuyout")} value={params.tenantBuyoutEnabled} onChange={(v) => onChange({ ...params, tenantBuyoutEnabled: v })} hint={t("simulator.housingBuyoutHint")} />
                  <ToggleRow label={t("simulator.housingLandBank")} value={params.landBankEnabled} onChange={(v) => onChange({ ...params, landBankEnabled: v })} hint={t("simulator.housingLandBankHint")} />
                  <ToggleRow label={t("simulator.housingRequisition")} value={params.requisitionEnabled} onChange={(v) => onChange({ ...params, requisitionEnabled: v })} hint={t("simulator.housingRequisitionHint")} />
                  <ToggleRow label={t("simulator.housingPreemption")} value={params.preemptionEnabled} onChange={(v) => onChange({ ...params, preemptionEnabled: v })} hint={t("simulator.housingPreemptionHint")} />
                </div>
              </div>
              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-orange-400 uppercase tracking-wider">🏗️ {t("simulator.housingBuild")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.housingReno")} value={params.publicRenovation} onChange={(v) => onChange({ ...params, publicRenovation: v })} hint={t("simulator.housingRenoHint")} />
                  <ToggleRow label={t("simulator.housingBTP")} value={params.publicConstruction} onChange={(v) => onChange({ ...params, publicConstruction: v })} hint={t("simulator.housingBTPHint")} />
                </div>
              </div>
            </div>
          )}

          {subTab === "stats" && (
            <div className="space-y-2">
              {HOUSING_STATS.map((stat, i) => (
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
