"use client";

import { useMemo, useState } from "react";
import { simulateIur, IUR_STATS, type IurParams } from "@/lib/simulator/iur";
import { useI18n } from "@/lib/i18n";

function KpiBox({ label, value, color }: { label: string; value: string; color: string }) {
  const m: Record<string,string> = { green:"border-green-700/50",blue:"border-blue-700/50",yellow:"border-yellow-700/50",red:"border-red-700/50",gray:"border-gray-700/50",cyan:"border-cyan-700/50",purple:"border-purple-700/50",indigo:"border-indigo-700/50",teal:"border-teal-700/50" };
  const mt: Record<string,string> = { green:"text-green-300",blue:"text-blue-300",yellow:"text-yellow-300",red:"text-red-300",gray:"text-gray-300",cyan:"text-cyan-300",purple:"text-purple-300",indigo:"text-indigo-300",teal:"text-teal-300" };
  return <div className={`bg-gray-800/40 rounded-lg border ${m[color]||"border-gray-700/50"} px-2 py-1.5 text-center`}><p className="text-[10px] text-gray-500">{label}</p><p className={`text-xs font-mono font-semibold ${mt[color]||"text-gray-300"}`}>{value}</p></div>;
}

export function IurPanelRender({ params, onChange }: { params: IurParams; onChange: (p: IurParams) => void }) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const o = useMemo(() => simulateIur(params), [params]);

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <div className="h-0.5 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500" />
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 text-left">
        <div className="flex items-center gap-2"><span className="text-lg">{String.fromCodePoint(0x1F4DD)}</span><div><h3 className="text-sm font-semibold text-gray-300">{t("simulator.iurPanel")}</h3><p className="text-xs text-gray-500">{t("simulator.iurSubtitle")}</p></div></div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>{String.fromCodePoint(0x25B6)}</span>
      </button>
      {expanded && (<IurInner params={params} onChange={onChange} o={o} />)}
    </div>
  );
}

function IurInner({ params, onChange, o }: { params: IurParams; onChange: (p: IurParams) => void; o: ReturnType<typeof simulateIur> }) {
  const { t } = useI18n();
  return (
    <div className="px-4 pb-4 space-y-3 overflow-x-auto">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="bg-gray-800/40 rounded-lg px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">{t("simulator.iurCurrentRevenue")}</p><p className="text-xs font-mono text-white">{IUR_STATS.combinedIncomeTaxRevenue} G$</p></div>
        <div className="bg-gray-800/40 rounded-lg px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">SMIC annuel</p><p className="text-xs font-mono text-green-300">{IUR_STATS.smicAnnuel.toLocaleString()}$</p></div>
        <div className="bg-gray-800/40 rounded-lg px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">Seuil exonere</p><p className="text-xs font-mono text-blue-300">{(IUR_STATS.smicAnnuel*4).toLocaleString()}$</p></div>
        <div className="bg-gray-800/40 rounded-lg px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">Depenses fiscales</p><p className="text-xs font-mono text-red-300">{IUR_STATS.totalTaxExpenditures} G$</p></div>
      </div>
      <div className="border-t border-gray-800 pt-3 space-y-2">
        <h4 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{String.fromCodePoint(0x1F4CA)} Resultats IUR</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <KpiBox label={t("simulator.iurTotalRevenue")} value={o.totalIurRevenue>=1000?(o.totalIurRevenue/1000).toFixed(1)+"G$":o.totalIurRevenue.toFixed(1)+"M$"} color="green" />
          <KpiBox label="Impact fiscal" value={(o.netFiscalImpact>=0?"+":"")+(o.netFiscalImpact>=1000?Math.abs(o.netFiscalImpact/1000).toFixed(1)+"G$":Math.abs(o.netFiscalImpact).toFixed(1)+"M$")} color="yellow" />
          <KpiBox label={t("simulator.iurWorkersAtZero")} value={o.workersAtZero.toFixed(1)+"%"} color="cyan" />
          <KpiBox label="Taux median" value={o.medianWorkerEffectiveRate.toFixed(1)+"%"} color="yellow" />
          <KpiBox label="Taux top 1%" value={o.top1EffectiveRate.toFixed(1)+"%"} color="red" />
          <KpiBox label="Progressivite" value={o.progressivityScore+"/100"} color="blue" />
          <KpiBox label="Part capital" value={o.capitalIncomeTaxShare.toFixed(1)+"%"} color="purple" />
          <KpiBox label="Part top 1%" value={o.top1RevenueShare.toFixed(1)+"%"} color="indigo" />
          <KpiBox label="Eco. admin" value={o.adminSavings.toFixed(1)+" G$"} color="teal" />
        </div>
      </div>
    </div>
  );
}