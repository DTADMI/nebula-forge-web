"use client";

import { useMemo, useState } from "react";
import { simulateInterprovincial, type InterprovincialOutput, DEFAULT_INTERPROVINCIAL } from "@/lib/simulator/interprovincial";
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
      <button onClick={() => onChange(!value)}
        className={`relative inline-flex h-4 w-8 shrink-0 items-center rounded-full transition-colors ${value ? "bg-green-600" : "bg-gray-600"}`}
        role="switch" aria-checked={value} aria-label={label}>
        <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${value ? "translate-x-3.5" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

interface InterprovincialPanelProps {
  params: typeof DEFAULT_INTERPROVINCIAL;
  onChange: (p: typeof DEFAULT_INTERPROVINCIAL) => void;
}

export default function InterprovincialPanel({ params, onChange }: InterprovincialPanelProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);

  const output: InterprovincialOutput = useMemo(() => simulateInterprovincial(params), [params]);

  const activeCount = [
    params.mutualRecognition, params.eliminateInternalBarriers, params.interprovincialFreeTrade,
    params.eastWestEnergyCorridor, params.hydroExportExpansion, params.energySharingAgreement,
    params.laborMobilityFull, params.certificationAutoRecognition, params.interprovincialHealthcare,
    params.fiscalCoordination, params.jointProcurement, params.interprovincialInfraBank,
    params.equalizationReform, params.interprovincialRnD, params.innovationCorridor,
  ].filter(Boolean).length;

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <button onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left">
        <div className="flex items-center gap-2">
          <span className="text-lg">🤝</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300"><GlossaryTooltip term="interprovincial-trade">{t("simulator.interprovPanel")}</GlossaryTooltip></h3>
            <p className="text-xs text-gray-500">
              {activeCount > 0 ? t("simulator.interprovActiveCount").replace("{count}", String(activeCount)) : t("simulator.interprovInactive")}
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
                <p className="text-[10px] text-gray-400">{t("simulator.interprovGDP")}</p>
                <p className="text-sm font-bold text-green-300">+{fmtB(output.gdpBoost)}</p>
              </div>
              <div className="bg-blue-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.interprovTrade")}</p>
                <p className="text-sm font-bold text-blue-300">+{fmtPct(output.interprovincialTradeGrowth)}</p>
              </div>
              <div className="bg-yellow-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.interprovBarriers")}</p>
                <p className="text-sm font-bold text-yellow-300">{fmtB(output.barrierEliminationSavings)}</p>
              </div>
              <div className="bg-teal-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.interprovHydro")}</p>
                <p className="text-sm font-bold text-teal-300">{fmtB(output.hydroExportRevenue)}</p>
              </div>
              <div className="bg-purple-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.interprovLabor")}</p>
                <p className="text-sm font-bold text-purple-300">{fmtK(output.laborMobilityBoost)}</p>
              </div>
              <div className="bg-pink-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.interprovProcurement")}</p>
                <p className="text-sm font-bold text-pink-300">{fmtB(output.jointProcurementSavings)}</p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="space-y-1">
              <h4 className="text-[11px] font-semibold text-green-400 uppercase tracking-wider">📦 {t("simulator.interprovCommerce")}</h4>
              <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                <ToggleRow label={t("simulator.interprovMutual")} value={params.mutualRecognition} onChange={(v) => onChange({ ...params, mutualRecognition: v })} hint={t("simulator.interprovMutualHint")} />
                <ToggleRow label={t("simulator.interprovEliminate")} value={params.eliminateInternalBarriers} onChange={(v) => onChange({ ...params, eliminateInternalBarriers: v })} hint={t("simulator.interprovEliminateHint")} />
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-[11px] font-semibold text-yellow-400 uppercase tracking-wider">⚡ {t("simulator.interprovEnergy")}</h4>
              <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                <ToggleRow label={t("simulator.interprovCorridor")} value={params.eastWestEnergyCorridor} onChange={(v) => onChange({ ...params, eastWestEnergyCorridor: v })} hint={t("simulator.interprovCorridorHint")} />
                <ToggleRow label={t("simulator.interprovHydroExp")} value={params.hydroExportExpansion} onChange={(v) => onChange({ ...params, hydroExportExpansion: v })} hint={t("simulator.interprovHydroExpHint")} />
                <ToggleRow label={t("simulator.interprovShare")} value={params.energySharingAgreement} onChange={(v) => onChange({ ...params, energySharingAgreement: v })} hint={t("simulator.interprovShareHint")} />
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">👷 {t("simulator.interprovWorkforce")}</h4>
              <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                <ToggleRow label={t("simulator.interprovMobility")} value={params.laborMobilityFull} onChange={(v) => onChange({ ...params, laborMobilityFull: v })} hint={t("simulator.interprovMobilityHint")} />
                <ToggleRow label={t("simulator.interprovCert")} value={params.certificationAutoRecognition} onChange={(v) => onChange({ ...params, certificationAutoRecognition: v })} hint={t("simulator.interprovCertHint")} />
                <ToggleRow label={t("simulator.interprovHealth")} value={params.interprovincialHealthcare} onChange={(v) => onChange({ ...params, interprovincialHealthcare: v })} hint={t("simulator.interprovHealthHint")} />
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-[11px] font-semibold text-purple-400 uppercase tracking-wider">💰 {t("simulator.interprovFiscal")}</h4>
              <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                <ToggleRow label={t("simulator.interprovFiscalCoord")} value={params.fiscalCoordination} onChange={(v) => onChange({ ...params, fiscalCoordination: v })} hint={t("simulator.interprovFiscalCoordHint")} />
                <ToggleRow label={t("simulator.interprovProcure")} value={params.jointProcurement} onChange={(v) => onChange({ ...params, jointProcurement: v })} hint={t("simulator.interprovProcureHint")} />
                <ToggleRow label={t("simulator.interprovInfraBank")} value={params.interprovincialInfraBank} onChange={(v) => onChange({ ...params, interprovincialInfraBank: v })} hint={t("simulator.interprovInfraBankHint")} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export { DEFAULT_INTERPROVINCIAL };