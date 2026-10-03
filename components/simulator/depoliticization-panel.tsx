"use client";

import { useMemo, useState } from "react";
import {
  simulateDepoliticization,
  DEPOLITICIZATION_STATS,
  DEPOLITICIZATION_MYTHS,
  DEPOLITICIZATION_TECHNIQUES,
  type DepoliticizationParams
} from "@/lib/simulator/depoliticization";
import { useI18n } from "@/lib/i18n";
import GlossaryTooltip from "@/components/ui/glossary-tooltip";

const fmtB = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}G` : `${n.toFixed(1)}M`);
const fmtPct = (n: number) => `${n.toFixed(1)}%`;
const fmtK = (n: number) => `${n.toFixed(0)}k`;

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

function SliderRow({ label, value, min, max, step, unit = "", onChange, hint }: {
  label: string; value: number; min: number; max: number; step: number;
  unit?: string; onChange: (v: number) => void; hint?: string;
}) {
  return (
    <div className="py-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">{label}</span>
        <span className="text-xs font-mono text-gray-200">{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        title={hint ?? label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 mt-0.5 rounded-full appearance-none bg-gray-700 cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-500"
      />
      {hint && <p className="text-[10px] text-gray-500 mt-0.5">{hint}</p>}
    </div>
  );
}

function KpiBox({ label, value, color }: { label: string; value: string; color: string }) {
  const borderMap: Record<string, string> = {
    green: "border-green-700/50", blue: "border-blue-700/50",
    yellow: "border-yellow-700/50", red: "border-red-700/50", gray: "border-gray-700/50",
    amber: "border-amber-700/50", rose: "border-rose-700/50",
  };
  const textMap: Record<string, string> = {
    green: "text-green-300", blue: "text-blue-300",
    yellow: "text-yellow-300", red: "text-red-300", gray: "text-gray-300",
    amber: "text-amber-300", rose: "text-rose-300",
  };
  return (
    <div className={`bg-gray-800/40 rounded-lg border ${borderMap[color] || "border-gray-700/50"} px-2 py-1.5 text-center`}>
      <p className="text-[10px] text-gray-500">{label}</p>
      <p className={`text-xs font-mono font-semibold ${textMap[color] || "text-gray-300"}`}>{value}</p>
    </div>
  );
}

export default function DepoliticizationPanel({ params, onChange }: {
  params: DepoliticizationParams; onChange: (p: DepoliticizationParams) => void;
}) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<"params" | "myths" | "techniques">("params");

  const output = useMemo(() => simulateDepoliticization(params), [params]);
  const activeCount = Object.entries(params)
    .filter(([k, v]) => typeof v === "boolean" && v === true && k !== "depoliticizationIndexTarget")
    .length;

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <div className="h-0.5 bg-gradient-to-r from-rose-600 via-amber-500 to-emerald-500" />
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🏛️</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300">
              <GlossaryTooltip term="depoliticization">{t("simulator.depolPanel")}</GlossaryTooltip>
            </h3>
            <p className="text-xs text-gray-500">
              {activeCount > 0
                ? t("simulator.agriActiveCount").replace("{count}", String(activeCount))
                : t("simulator.agriInactive")}
            </p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3 overflow-x-auto">
          {/* Context stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="bg-gray-800/40 rounded-lg px-2 py-1.5">
              <p className="text-[10px] text-gray-500">{t("simulator.depolCharityTax")}</p>
              <p className="text-xs font-mono text-white">{DEPOLITICIZATION_STATS.charityTaxExpenditure} G$</p>
            </div>
            <div className="bg-gray-800/40 rounded-lg px-2 py-1.5">
              <p className="text-[10px] text-gray-500">{t("simulator.depolFoodBankVisits")}</p>
              <p className="text-xs font-mono text-white">{(DEPOLITICIZATION_STATS.foodBankVisits / 1_000_000).toFixed(1)}M</p>
            </div>
            <div className="bg-gray-800/40 rounded-lg px-2 py-1.5">
              <p className="text-[10px] text-gray-500">{t("simulator.depolTop1Share")}</p>
              <p className="text-xs font-mono text-rose-300">{DEPOLITICIZATION_STATS.charityTaxExpenditureToTop1}%</p>
            </div>
            <div className="bg-gray-800/40 rounded-lg px-2 py-1.5">
              <p className="text-[10px] text-gray-500">{t("simulator.depolTrustGovt")}</p>
              <p className="text-xs font-mono text-amber-300">{DEPOLITICIZATION_STATS.trustInGovernment}%</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 border-b border-gray-800 pb-2">
            {(["params", "myths", "techniques"] as const).map((tId) => (
              <button
                key={tId}
                onClick={() => setTab(tId)}
                className={`px-2.5 py-1 text-xs rounded-t transition-colors ${tab === tId ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}
              >
                {t("simulator.depol" + tId.charAt(0).toUpperCase() + tId.slice(1))}
              </button>
            ))}
          </div>

          {/* Tab: Params */}
          {tab === "params" && (
            <div className="space-y-3">
              {/* Charity reform */}
              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-rose-400 uppercase tracking-wider">💰 {t("simulator.depolCharityReform")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5 space-y-1">
                  <ToggleRow label={t("simulator.depolCapOverhead")} value={params.capCharityOverheadPct} onChange={(v) => onChange({ ...params, capCharityOverheadPct: v })} hint={t("simulator.depolCapOverheadHint")} />
                  <ToggleRow label={t("simulator.depolTransparency")} value={params.requireCharityTransparency} onChange={(v) => onChange({ ...params, requireCharityTransparency: v })} hint={t("simulator.depolTransparencyHint")} />
                  <ToggleRow label={t("simulator.depolBanCorpBoards")} value={params.banCorporateCharityBoards} onChange={(v) => onChange({ ...params, banCorporateCharityBoards: v })} hint={t("simulator.depolBanCorpBoardsHint")} />
                </div>
              </div>

              {/* Tax reform */}
              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">📊 {t("simulator.depolTaxReform")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5 space-y-1">
                  <ToggleRow label={t("simulator.depolReplaceDeduction")} value={params.replaceCharityDeductionWithCredit} onChange={(v) => onChange({ ...params, replaceCharityDeductionWithCredit: v })} hint={t("simulator.depolReplaceDeductionHint")} />
                  <ToggleRow label={t("simulator.depolCapDonations")} value={params.capCharityDeductionTotal} onChange={(v) => onChange({ ...params, capCharityDeductionTotal: v })} hint={t("simulator.depolCapDonationsHint")} />
                  <ToggleRow label={t("simulator.depolTaxFoundations")} value={params.taxPhilanthropyFoundations} onChange={(v) => onChange({ ...params, taxPhilanthropyFoundations: v })} hint={t("simulator.depolTaxFoundationsHint")} />
                </div>
              </div>

              {/* Public service restoration */}
              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-green-400 uppercase tracking-wider">🏥 {t("simulator.depolPublicServices")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5 space-y-1">
                  <ToggleRow label={t("simulator.depolRedirectSubsidy")} value={params.redirectCharitySubsidyToPublic} onChange={(v) => onChange({ ...params, redirectCharitySubsidyToPublic: v })} hint={t("simulator.depolRedirectSubsidyHint")} />
                  {params.redirectCharitySubsidyToPublic && (
                    <SliderRow label={t("simulator.depolReinvestmentRate")} value={params.publicServiceReinvestmentRate} min={10} max={100} step={5} unit="%" onChange={(v) => onChange({ ...params, publicServiceReinvestmentRate: v })} />
                  )}
                  <ToggleRow label={t("simulator.depolGuaranteeFood")} value={params.guaranteeFoodSecurity} onChange={(v) => onChange({ ...params, guaranteeFoodSecurity: v })} hint={t("simulator.depolGuaranteeFoodHint")} />
                  <ToggleRow label={t("simulator.depolBanFoodCorp")} value={params.banFoodBankCorporateSponsors} onChange={(v) => onChange({ ...params, banFoodBankCorporateSponsors: v })} hint={t("simulator.depolBanFoodCorpHint")} />
                </div>
              </div>

              {/* Democratic protection */}
              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">🗳️ {t("simulator.depolDemocracy")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5 space-y-1">
                  <ToggleRow label={t("simulator.depolRemoveAdvocacyLimits")} value={params.removeNPOAdvocacyLimits} onChange={(v) => onChange({ ...params, removeNPOAdvocacyLimits: v })} hint={t("simulator.depolRemoveAdvocacyLimitsHint")} />
                  <ToggleRow label={t("simulator.depolFundAdvocacy")} value={params.publicFundingForAdvocacyNPOs} onChange={(v) => onChange({ ...params, publicFundingForAdvocacyNPOs: v })} hint={t("simulator.depolFundAdvocacyHint")} />
                  <ToggleRow label={t("simulator.depolCivicEducation")} value={params.politicalEngagementEducation} onChange={(v) => onChange({ ...params, politicalEngagementEducation: v })} hint={t("simulator.depolCivicEducationHint")} />
                  <ToggleRow label={t("simulator.depolBanCorpDonations")} value={params.banCorporatePoliticalDonations} onChange={(v) => onChange({ ...params, banCorporatePoliticalDonations: v })} hint={t("simulator.depolBanCorpDonationsHint")} />
                </div>
              </div>

              {/* KPI outputs */}
              {activeCount > 0 && (
                <div className="border-t border-gray-800 pt-3 space-y-2">
                  <h4 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">📊 {t("simulator.depolOutputs")}</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <KpiBox label={t("simulator.depolRevenueGained")} value={`+${fmtB(output.publicRevenueGained)}$`} color="green" />
                    <KpiBox label={t("simulator.depolOverheadWaste")} value={`-${fmtB(output.charityOverheadWaste)}$`} color="red" />
                    <KpiBox label={t("simulator.depolRedirectPublic")} value={`${fmtB(output.redirectToPublicServices)}$`} color="amber" />
                    <KpiBox label={t("simulator.depolScore")} value={`${output.depoliticizationScore}/100`} color={output.depoliticizationScore < 30 ? "green" : "red"} />
                    <KpiBox label={t("simulator.depolPoliticalEngagement")} value={`${output.politicalEngagementIndex}/100`} color="blue" />
                    <KpiBox label={t("simulator.depolCorpInfluence")} value={`-${fmtPct(output.corporateInfluenceReduction)}`} color="green" />
                    <KpiBox label={t("simulator.depolFoodBankDependency")} value={fmtPct(output.foodBankDependency)} color={output.foodBankDependency < 10 ? "green" : "rose"} />
                    <KpiBox label={t("simulator.depolWelfareRestoration")} value={`${output.welfareStateRestorationIndex}/100`} color="green" />
                    <KpiBox label={t("simulator.depolAdvocacyProtected")} value={fmtK(output.advocacyNPOsProtected)} color="blue" />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab: Myths */}
          {tab === "myths" && (
            <div className="space-y-2">
              {DEPOLITICIZATION_MYTHS.map((m) => (
                <div key={m.id} className="bg-gray-800/30 rounded-lg p-3 text-xs">
                  <p className="text-red-400 font-semibold">❌ {m.myth}</p>
                  <p className="text-green-400 mt-1">✅ {m.reality}</p>
                  <p className="text-gray-500 mt-1 italic">{m.source}</p>
                </div>
              ))}
            </div>
          )}

          {/* Tab: Techniques */}
          {tab === "techniques" && (
            <div className="space-y-2">
              {DEPOLITICIZATION_TECHNIQUES.map((tech, i) => (
                <div key={i} className="bg-gray-800/30 rounded-lg p-3">
                  <p className="text-xs font-semibold text-amber-300">{i + 1}. {tech.technique}</p>
                  <p className="text-xs text-gray-300 mt-1">{tech.description}</p>
                  <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1 text-[10px]">
                    <div>
                      <span className="text-red-400 font-semibold">{t("simulator.depolExamples")}: </span>
                      <span className="text-gray-400">{tech.examples}</span>
                    </div>
                    <div>
                      <span className="text-green-400 font-semibold">{t("simulator.depolCounterStrategy")}: </span>
                      <span className="text-gray-400">{tech.counterStrategy}</span>
                    </div>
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