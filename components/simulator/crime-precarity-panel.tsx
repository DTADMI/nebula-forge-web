"use client";

import { useMemo, useState } from "react";
import { simulateCrimeAndPrecarity, CRIME_MYTHS } from "@/lib/simulator/crime-precarity";
import type { CrimeAndPrecarityParams } from "@/lib/simulator/crime-precarity";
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
      <button onClick={() => onChange(!value)}
        className={`relative inline-flex h-4 w-8 shrink-0 items-center rounded-full transition-colors ${value ? "bg-green-600" : "bg-gray-600"}`}
        role="switch" aria-checked={value} aria-label={label}>
        <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${value ? "translate-x-3.5" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

export const DEFAULT_CRIME_PRECARITY: CrimeAndPrecarityParams = {
  defundPoliceRedirect: false, policeBudgetRedirectPct: 10,
  communityCrisisResponse: false, restorativeJusticePrograms: false,
  decriminalizeDrugs: false, decriminalizeSexWork: false, banCarding: false,
  guaranteedHousingFirst: false, freePublicTransport: false, youthCommunityCenters: false,
  mentalHealthInvestment: 0, prisonAlternatives: false,
  expungeCannabisRecords: false, expungeAllNonviolentRecords: false,
  policeDeescalationTraining: false, antiBiasPoliceTraining: false,
  policeBodyCamerasMandatory: false, independentPoliceOversight: false,
};

interface CrimePanelProps { params: CrimeAndPrecarityParams; onChange: (p: CrimeAndPrecarityParams) => void; }

export default function CrimeAndPrecarityPanel({ params, onChange }: CrimePanelProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [subTab, setSubTab] = useState<"params" | "myths">("params");
  const output = useMemo(() => simulateCrimeAndPrecarity(params), [params]);

  const activeCount = [
    params.defundPoliceRedirect, params.communityCrisisResponse, params.restorativeJusticePrograms,
    params.decriminalizeDrugs, params.decriminalizeSexWork, params.banCarding,
    params.guaranteedHousingFirst, params.youthCommunityCenters, params.prisonAlternatives,
    params.expungeAllNonviolentRecords, params.independentPoliceOversight,
  ].filter(Boolean).length;

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <button onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left">
        <div className="flex items-center gap-2">
          <span className="text-lg">⚖️</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300"><GlossaryTooltip term="restorative-justice">{t("simulator.crimePanel")}</GlossaryTooltip></h3>
            <p className="text-xs text-gray-500">
              {activeCount > 0 ? t("simulator.crimeActiveCount").replace("{count}", String(activeCount)) : t("simulator.crimeInactive")}
            </p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>
      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {activeCount > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <div className="bg-green-900/30 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-400">{t("simulator.crimeBudget")}</p><p className="text-sm font-bold text-green-300">{output.policeBudgetFreed} G$</p></div>
              <div className="bg-blue-900/30 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-400">{t("simulator.crimeIncarcRed")}</p><p className="text-sm font-bold text-blue-300">{fmtK(output.incarcerationReduction)}</p></div>
              <div className="bg-purple-900/30 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-400">{t("simulator.crimeScore")}</p><p className="text-sm font-bold text-purple-300">{fmtPct(output.justiceReformScore)}</p></div>
            </div>
          )}
          <div className="flex gap-1 border-b border-gray-800 pb-2">
            <button onClick={() => setSubTab("params")} className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "params" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>{t("simulator.crimeReforms")}</button>
            <button onClick={() => setSubTab("myths")} className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "myths" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>{t("simulator.crimeMythsTab")}</button>
          </div>
          {subTab === "params" && (
            <div className="space-y-3">
              <div className="space-y-1"><h4 className="text-[11px] font-semibold text-red-400 uppercase tracking-wider">🚔 {t("simulator.crimeAlternatives")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.crimeRedirect")} value={params.defundPoliceRedirect} onChange={(v) => onChange({ ...params, defundPoliceRedirect: v })} hint={t("simulator.crimeRedirectHint")} />
                  <ToggleRow label={t("simulator.crimeCrisis")} value={params.communityCrisisResponse} onChange={(v) => onChange({ ...params, communityCrisisResponse: v })} hint={t("simulator.crimeCrisisHint")} />
                  <ToggleRow label={t("simulator.crimeRestorative")} value={params.restorativeJusticePrograms} onChange={(v) => onChange({ ...params, restorativeJusticePrograms: v })} hint={t("simulator.crimeRestorativeHint")} />
                </div>
              </div>
              <div className="space-y-1"><h4 className="text-[11px] font-semibold text-green-400 uppercase tracking-wider">🌿 {t("simulator.crimeDecrim")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.crimeDrugs")} value={params.decriminalizeDrugs} onChange={(v) => onChange({ ...params, decriminalizeDrugs: v })} hint={t("simulator.crimeDrugsHint")} />
                  <ToggleRow label={t("simulator.crimeSexWork")} value={params.decriminalizeSexWork} onChange={(v) => onChange({ ...params, decriminalizeSexWork: v })} hint={t("simulator.crimeSexWorkHint")} />
                </div>
              </div>
              <div className="space-y-1"><h4 className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">🏠 {t("simulator.crimePrevention")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.crimeHousingFirst")} value={params.guaranteedHousingFirst} onChange={(v) => onChange({ ...params, guaranteedHousingFirst: v })} hint={t("simulator.crimeHousingFirstHint")} />
                  <ToggleRow label={t("simulator.crimeYouthCenter")} value={params.youthCommunityCenters} onChange={(v) => onChange({ ...params, youthCommunityCenters: v })} hint={t("simulator.crimeYouthCenterHint")} />
                  <ToggleRow label={t("simulator.crimePrisonAlt")} value={params.prisonAlternatives} onChange={(v) => onChange({ ...params, prisonAlternatives: v })} hint={t("simulator.crimePrisonAltHint")} />
                </div>
              </div>
            </div>
          )}
          {subTab === "myths" && (
            <div className="space-y-3">
              {CRIME_MYTHS.map((m) => (
                <div key={m.id} className="bg-gray-800/30 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <span className="text-lg shrink-0">❌</span>
                    <div>
                      <p className="text-xs font-semibold text-red-400">{t("simulator.crimeMythLabel")}: {m.myth}</p>
                      <p className="text-xs font-semibold text-green-400 mt-1">✅ {t("simulator.crimeRealityLabel")}: {m.reality}</p>
                      <p className="text-[10px] text-gray-500 mt-1 italic">📊 {m.evidence}</p>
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