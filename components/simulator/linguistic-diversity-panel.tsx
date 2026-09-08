"use client";

import { useMemo, useState } from "react";
import { simulateLinguisticDiversity, IDENTITY_MYTHS } from "@/lib/simulator/linguistic-diversity";
import type { LinguisticDiversityParams } from "@/lib/simulator/linguistic-diversity";
import { useI18n } from "@/lib/i18n";
import GlossaryTooltip from "@/components/ui/glossary-tooltip";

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

interface LinguisticPanelProps { params: LinguisticDiversityParams; onChange: (p: LinguisticDiversityParams) => void; }

export default function LinguisticDiversityPanel({ params, onChange }: LinguisticPanelProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [subTab, setSubTab] = useState<"params" | "myths">("params");
  const output = useMemo(() => simulateLinguisticDiversity(params), [params]);

  const activeCount = [
    params.francisationPrograms, params.workplaceFrenchSupport, params.frenchCulturalPrograms,
    params.indigenousImmersionSchools, params.officialIndigenousLanguages, params.indigenousMediaSupport,
    params.languageDiscriminationBan, params.interpreterServices, params.multilingualPublicServices,
    params.linguisticRightsCommission, params.antiRacismEducation, params.historyColonialismCurriculum,
    params.newcomerWelcomePrograms,
  ].filter(Boolean).length;

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <button onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left">
        <div className="flex items-center gap-2">
          <span className="text-lg">🗣️</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300"><GlossaryTooltip term="linguistic-diversity">{t("simulator.lingPanel")}</GlossaryTooltip></h3>
            <p className="text-xs text-gray-500">
              {activeCount > 0 ? t("simulator.lingActive").replace("{count}", String(activeCount)) : t("simulator.lingInactive")}
            </p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>
      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {activeCount > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <div className="bg-green-900/30 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-400">{t("simulator.lingCohesion")}</p><p className="text-sm font-bold text-green-300">{fmtPct(output.socialCohesionScore)}</p></div>
              <div className="bg-blue-900/30 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-400">{t("simulator.lingNewcomer")}</p><p className="text-sm font-bold text-blue-300">{fmtPct(output.newcomerIntegrationScore)}</p></div>
              <div className="bg-purple-900/30 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-400">{t("simulator.lingIndigenous")}</p><p className="text-sm font-bold text-purple-300">{fmtPct(output.indigenousReconciliationScore)}</p></div>
            </div>
          )}
          <div className="flex gap-1 border-b border-gray-800 pb-2">
            <button onClick={() => setSubTab("params")} className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "params" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>{t("simulator.lingReforms")}</button>
            <button onClick={() => setSubTab("myths")} className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "myths" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>{t("simulator.lingMyths")}</button>
          </div>
          {subTab === "params" && (
            <div className="space-y-3">
              <div className="space-y-1"><h4 className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">🥖 {t("simulator.lingFrench")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.lingFrancisation")} value={params.francisationPrograms} onChange={(v) => onChange({ ...params, francisationPrograms: v })} hint={t("simulator.lingFrancisationHint")} />
                  <ToggleRow label={t("simulator.lingWorkplace")} value={params.workplaceFrenchSupport} onChange={(v) => onChange({ ...params, workplaceFrenchSupport: v })} hint={t("simulator.lingWorkplaceHint")} />
                  <ToggleRow label={t("simulator.lingFrenchCulture")} value={params.frenchCulturalPrograms} onChange={(v) => onChange({ ...params, frenchCulturalPrograms: v })} hint={t("simulator.lingFrenchCultureHint")} />
                </div>
              </div>
              <div className="space-y-1"><h4 className="text-[11px] font-semibold text-orange-400 uppercase tracking-wider">🪶 {t("simulator.lingIndigenousLang")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.lingImmersion")} value={params.indigenousImmersionSchools} onChange={(v) => onChange({ ...params, indigenousImmersionSchools: v })} hint={t("simulator.lingImmersionHint")} />
                  <ToggleRow label={t("simulator.lingOfficial")} value={params.officialIndigenousLanguages} onChange={(v) => onChange({ ...params, officialIndigenousLanguages: v })} hint={t("simulator.lingOfficialHint")} />
                  <ToggleRow label={t("simulator.lingIndigMedia")} value={params.indigenousMediaSupport} onChange={(v) => onChange({ ...params, indigenousMediaSupport: v })} hint={t("simulator.lingIndigMediaHint")} />
                </div>
              </div>
              <div className="space-y-1"><h4 className="text-[11px] font-semibold text-purple-400 uppercase tracking-wider">🤲 {t("simulator.lingDecolonize")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.lingAntiRacism")} value={params.antiRacismEducation} onChange={(v) => onChange({ ...params, antiRacismEducation: v })} hint={t("simulator.lingAntiRacismHint")} />
                  <ToggleRow label={t("simulator.lingColonialHist")} value={params.historyColonialismCurriculum} onChange={(v) => onChange({ ...params, historyColonialismCurriculum: v })} hint={t("simulator.lingColonialHistHint")} />
                  <ToggleRow label={t("simulator.lingWelcome")} value={params.newcomerWelcomePrograms} onChange={(v) => onChange({ ...params, newcomerWelcomePrograms: v })} hint={t("simulator.lingWelcomeHint")} />
                  <ToggleRow label={t("simulator.lingDiscrimBan")} value={params.languageDiscriminationBan} onChange={(v) => onChange({ ...params, languageDiscriminationBan: v })} hint={t("simulator.lingDiscrimBanHint")} />
                </div>
              </div>
            </div>
          )}
          {subTab === "myths" && (
            <div className="space-y-3">
              {IDENTITY_MYTHS.map((m) => (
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