"use client";

import { useMemo, useState } from "react";
import { simulateJobGuarantee, JG_STATS, type JobGuaranteeParams } from "@/lib/simulator/job-guarantee";
import { useI18n } from "@/lib/i18n";

function KpiBox({ label, value, color }: { label: string; value: string; color: string }) {
  const m: Record<string,string> = { green:"border-green-700/50",blue:"border-blue-700/50",yellow:"border-yellow-700/50",red:"border-red-700/50",gray:"border-gray-700/50",cyan:"border-cyan-700/50",purple:"border-purple-700/50",indigo:"border-indigo-700/50",teal:"border-teal-700/50",emerald:"border-emerald-700/50" };
  const mt: Record<string,string> = { green:"text-green-300",blue:"text-blue-300",yellow:"text-yellow-300",red:"text-red-300",gray:"text-gray-300",cyan:"text-cyan-300",purple:"text-purple-300",indigo:"text-indigo-300",teal:"text-teal-300",emerald:"text-emerald-300" };
  return <div className={`bg-gray-800/40 rounded-lg border ${m[color]||"border-gray-700/50"} px-2 py-1.5 text-center`}><p className="text-[10px] text-gray-500">{label}</p><p className={`text-xs font-mono font-semibold ${mt[color]||"text-gray-300"}`}>{value}</p></div>;
}

export function JobGuaranteePanelRender({ params, onChange }: { params: JobGuaranteeParams; onChange: (p: JobGuaranteeParams) => void }) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const o = useMemo(() => simulateJobGuarantee(params), [params]);

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <div className="h-0.5 bg-gradient-to-r from-teal-500 via-green-500 to-emerald-500" />
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 text-left">
        <div className="flex items-center gap-2"><span className="text-lg">{String.fromCodePoint(0x1F477)}</span><div><h3 className="text-sm font-semibold text-gray-300">{t("simulator.jgPanel")}</h3><p className="text-xs text-gray-500">{t("simulator.jgSubtitle")}</p></div></div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>{String.fromCodePoint(0x25B6)}</span>
      </button>
      {expanded && (<JgInner o={o} />)}
    </div>
  );
}

function JgInner({ o }: { o: ReturnType<typeof simulateJobGuarantee> }) {
  const { t } = useI18n();
  return (
    <div className="px-4 pb-4 space-y-3 overflow-x-auto">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="bg-gray-800/40 rounded-lg px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">{t("simulator.jgUnemployed")}</p><p className="text-xs font-mono text-white">{JG_STATS.quebecUnemployed.toLocaleString()}</p></div>
        <div className="bg-gray-800/40 rounded-lg px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">{t("simulator.jgLongTerm")}</p><p className="text-xs font-mono text-amber-300">{JG_STATS.longTermUnemployed.toLocaleString()}</p></div>
        <div className="bg-gray-800/40 rounded-lg px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">{t("simulator.jgEI")}</p><p className="text-xs font-mono text-white">{JG_STATS.eiSpendingQuebec} G$</p></div>
        <div className="bg-gray-800/40 rounded-lg px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">{t("simulator.jgSocialAssistance")}</p><p className="text-xs font-mono text-white">{JG_STATS.socialAssistanceQuebec} G$</p></div>
      </div>
      <div className="border-t border-gray-800 pt-3 space-y-2">
        <h4 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{String.fromCodePoint(0x1F4CA)} Resultats Garantie d'Emploi</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <KpiBox label={t("simulator.jgPositions")} value={o.filledPositions.toLocaleString()+"/"+o.totalPositions.toLocaleString()} color="teal" />
          <KpiBox label={t("simulator.jgTotalBudget")} value={o.totalBudget>=1000?(o.totalBudget/1000).toFixed(1)+"G$":o.totalBudget.toFixed(1)+"M$"} color="gray" />
          <KpiBox label={t("simulator.jgNetFiscal")} value={(o.netFiscalImpact>=0?"+":"")+(Math.abs(o.netFiscalImpact)>=1000?(Math.abs(o.netFiscalImpact)/1000).toFixed(1)+"G$":Math.abs(o.netFiscalImpact).toFixed(1)+"M$")} color={o.netFiscalImpact<=0?"green":"red"} />
          <KpiBox label={t("simulator.jgUnemploymentRate")} value={o.effectiveUnemploymentRate.toFixed(1)+"%"} color="blue" />
          <KpiBox label={t("simulator.jgGDPImpact")} value={o.gdpImpact.toFixed(1)+" G$"} color="yellow" />
          <KpiBox label={t("simulator.jgCommunityBenefit")} value={o.communityBenefitScore+"/100"} color="indigo" />
          <KpiBox label={t("simulator.jgGenderEquity")} value={o.genderEquityScore+"/100"} color="purple" />
          <KpiBox label={t("simulator.jgROI")} value={o.roi+"x"} color="cyan" />
          <KpiBox label={t("simulator.jgSavings")} value={(o.eiSavings+o.socialAssistanceSavings)>=1000?((o.eiSavings+o.socialAssistanceSavings)/1000).toFixed(1)+"G$":(o.eiSavings+o.socialAssistanceSavings).toFixed(1)+"M$"} color="emerald" />
        </div>
      </div>
    </div>
  );
}