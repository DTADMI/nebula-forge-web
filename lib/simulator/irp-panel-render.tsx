"use client";

import { useMemo, useState } from "react";
import { simulateIrp, IRP_STATS, type IrpParams } from "@/lib/simulator/irp";
import { useI18n } from "@/lib/i18n";

export function IrpPanelRender({ params, onChange }: { params: IrpParams; onChange: (p: IrpParams) => void }) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const o = useMemo(() => simulateIrp(params), [params]);

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <div className="h-0.5 bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500" />
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left">
        <div className="flex items-center gap-2">
          <span className="text-lg">🏛️</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300">{t("simulator.irpPanel")}</h3>
            <p className="text-xs text-gray-500">{t("simulator.irpSubtitle")}</p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>
      {expanded && (
        <div className="px-4 pb-4 space-y-3 overflow-x-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div className="bg-gray-800/40 rounded-lg border border-yellow-700/50 px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">Recettes IRP</p><p className="text-xs font-mono text-yellow-300">{o.totalIrpRevenue.toFixed(1)} G$</p></div>
            <div className="bg-gray-800/40 rounded-lg border border-green-700/50 px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">Impact fiscal net</p><p className="text-xs font-mono text-green-300">{(o.netFiscalImpact >= 0 ? "+" : "") + o.netFiscalImpact.toFixed(1)} G$</p></div>
            <div className="bg-gray-800/40 rounded-lg border border-blue-700/50 px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">Taux effectif</p><p className="text-xs font-mono text-blue-300">{o.effectiveIrpRate.toFixed(1)}%</p></div>
            <div className="bg-gray-800/40 rounded-lg border border-purple-700/50 px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">Profit net</p><p className="text-xs font-mono text-purple-300">{o.netProfitPct.toFixed(1)}%</p></div>
            <div className="bg-gray-800/40 rounded-lg border border-cyan-700/50 px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">Incitatif à lemploi</p><p className="text-xs font-mono text-cyan-300">{o.employmentIncentiveScore}/100</p></div>
            <div className="bg-gray-800/40 rounded-lg border border-indigo-700/50 px-2 py-1.5 text-center"><p className="text-[10px] text-gray-500">Transfert fiscal</p><p className="text-xs font-mono text-indigo-300">{o.taxShiftPct.toFixed(1)}%</p></div>
          </div>
          {o.safeguardTriggered && (
            <div className="bg-red-900/20 border border-red-800/30 rounded-lg p-2 text-[10px] text-red-300">
              ⚠️ Clause de sauvegarde activee — {o.enterprisesSafeguarded}% des entreprises protegees
            </div>
          )}
          <div className="bg-gray-800/30 rounded-lg p-2 text-[10px] text-gray-300">
            <p className="text-gray-400 font-semibold">Revenus par zone:</p>
            <p>Zone moderee (30-50% capital): {o.moderateZoneRevenue.toFixed(1)} G$ | Zone haute-captation (50%+): {o.highCaptationRevenue.toFixed(1)} G$</p>
          </div>
        </div>
      )}
    </div>
  );
}
