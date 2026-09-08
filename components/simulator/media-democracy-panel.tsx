"use client";

import { useMemo, useState } from "react";
import { simulateMediaDemocracy, MEDIA_MYTHS } from "@/lib/simulator/media-democracy";
import type { MediaDemocracyParams } from "@/lib/simulator/media-democracy";
import { useI18n } from "@/lib/i18n";
import GlossaryTooltip from "@/components/ui/glossary-tooltip";

const fmtK = (n: number) => `${n.toFixed(0)}k`;
const fmtPct = (n: number) => `${n.toFixed(1)}%`;

function ToggleRow({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <div className="flex items-start justify-between py-1.5 gap-2">
      <div className="flex-1 min-w-0"><p className="text-xs text-gray-300 min-w-0 break-words">{label}</p>{hint && <p className="text-[10px] text-gray-500">{hint}</p>}</div>
      <button onClick={() => onChange(!value)} className={`relative inline-flex h-4 w-8 shrink-0 items-center rounded-full transition-colors ${value ? "bg-green-600" : "bg-gray-600"}`} role="switch" aria-checked={value} aria-label={label}>
        <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${value ? "translate-x-3.5" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

interface MediaDemocracyPanelProps { params: MediaDemocracyParams; onChange: (p: MediaDemocracyParams) => void; }

export default function MediaDemocracyPanel({ params, onChange }: MediaDemocracyPanelProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [subTab, setSubTab] = useState<"params" | "myths">("params");
  const output = useMemo(() => simulateMediaDemocracy(params), [params]);

  const activeCount = [
    params.localJournalismFund, params.mediaOwnershipCap, params.crossMediaOwnershipBan,
    params.journalismCoopSupport, params.independentMediaTaxCredit, params.nonprofitMediaStatus,
    params.mediaLiteracyCurriculum, params.factCheckingPublicService,
    params.indigenousMediaFunding, params.communityRadioSupport, params.antiMonopolyEnforcement,
  ].filter(Boolean).length;

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left">
        <div className="flex items-center gap-2"><span className="text-lg">📰</span><div><h3 className="text-sm font-semibold text-gray-300"><GlossaryTooltip term="media-concentration">{t("simulator.mediaPanel")}</GlossaryTooltip></h3><p className="text-xs text-gray-500">{activeCount > 0 ? t("simulator.mediaActive").replace("{count}", String(activeCount)) : t("simulator.mediaInactive")}</p></div></div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>
      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {activeCount > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <div className="bg-green-900/30 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-400">{t("simulator.mediaTrust")}</p><p className="text-sm font-bold text-green-300">{fmtPct(output.mediaTrustIndex)}</p></div>
              <div className="bg-blue-900/30 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-400">{t("simulator.mediaJournalists")}</p><p className="text-sm font-bold text-blue-300">{fmtK(output.journalistsFunded)}</p></div>
              <div className="bg-purple-900/30 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-400">{t("simulator.mediaScore")}</p><p className="text-sm font-bold text-purple-300">{fmtPct(output.democraticAccountabilityScore)}</p></div>
            </div>
          )}
          <div className="flex gap-1 border-b border-gray-800 pb-2">
            <button onClick={() => setSubTab("params")} className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "params" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>{t("simulator.mediaReforms")}</button>
            <button onClick={() => setSubTab("myths")} className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "myths" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>{t("simulator.mediaMythsTab")}</button>
          </div>
          {subTab === "params" && (
            <div className="space-y-3">
              <div className="space-y-1"><h4 className="text-[11px] font-semibold text-red-400 uppercase tracking-wider">🏛️ {t("simulator.mediaPublic")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.mediaCbcFund")} value={params.publicBroadcasterFunding > 1.2} onChange={(v) => onChange({ ...params, publicBroadcasterFunding: v ? 2.0 : 1.2 })} hint={t("simulator.mediaCbcFundHint")} />
                  <ToggleRow label={t("simulator.mediaIndependence")} value={params.publicBroadcasterIndependence} onChange={(v) => onChange({ ...params, publicBroadcasterIndependence: v })} hint={t("simulator.mediaIndependenceHint")} />
                  <ToggleRow label={t("simulator.mediaLocalFund")} value={params.localJournalismFund} onChange={(v) => onChange({ ...params, localJournalismFund: v, localJournalismFundAmount: v ? 0.5 : 0 })} hint={t("simulator.mediaLocalFundHint")} />
                </div>
              </div>
              <div className="space-y-1"><h4 className="text-[11px] font-semibold text-yellow-400 uppercase tracking-wider">🚫 {t("simulator.mediaAntiConc")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.mediaCap")} value={params.mediaOwnershipCap} onChange={(v) => onChange({ ...params, mediaOwnershipCap: v })} hint={t("simulator.mediaCapHint")} />
                  <ToggleRow label={t("simulator.mediaCrossBan")} value={params.crossMediaOwnershipBan} onChange={(v) => onChange({ ...params, crossMediaOwnershipBan: v })} hint={t("simulator.mediaCrossBanHint")} />
                  <ToggleRow label={t("simulator.mediaAntitrust")} value={params.antiMonopolyEnforcement} onChange={(v) => onChange({ ...params, antiMonopolyEnforcement: v })} hint={t("simulator.mediaAntitrustHint")} />
                </div>
              </div>
              <div className="space-y-1"><h4 className="text-[11px] font-semibold text-green-400 uppercase tracking-wider">🤝 {t("simulator.mediaCoops")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.mediaCoopSupport")} value={params.journalismCoopSupport} onChange={(v) => onChange({ ...params, journalismCoopSupport: v })} hint={t("simulator.mediaCoopSupportHint")} />
                  <ToggleRow label={t("simulator.mediaTaxCredit")} value={params.independentMediaTaxCredit} onChange={(v) => onChange({ ...params, independentMediaTaxCredit: v })} hint={t("simulator.mediaTaxCreditHint")} />
                  <ToggleRow label={t("simulator.mediaNonprofit")} value={params.nonprofitMediaStatus} onChange={(v) => onChange({ ...params, nonprofitMediaStatus: v })} hint={t("simulator.mediaNonprofitHint")} />
                </div>
              </div>
              <div className="space-y-1"><h4 className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">📚 {t("simulator.mediaLiteracy")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.mediaCurriculum")} value={params.mediaLiteracyCurriculum} onChange={(v) => onChange({ ...params, mediaLiteracyCurriculum: v })} hint={t("simulator.mediaCurriculumHint")} />
                  <ToggleRow label={t("simulator.mediaFactCheck")} value={params.factCheckingPublicService} onChange={(v) => onChange({ ...params, factCheckingPublicService: v })} hint={t("simulator.mediaFactCheckHint")} />
                  <ToggleRow label={t("simulator.mediaPlatformTransp")} value={params.digitalPlatformTransparency} onChange={(v) => onChange({ ...params, digitalPlatformTransparency: v })} hint={t("simulator.mediaPlatformTranspHint")} />
                </div>
              </div>
            </div>
          )}
          {subTab === "myths" && (
            <div className="space-y-3">
              {MEDIA_MYTHS.map((m) => (
                <div key={m.id} className="bg-gray-800/30 rounded-lg p-3">
                  <div className="flex items-start gap-2"><span className="text-lg shrink-0">❌</span><div><p className="text-xs font-semibold text-red-400">{t("simulator.crimeMythLabel")}: {m.myth}</p><p className="text-xs font-semibold text-green-400 mt-1">✅ {t("simulator.crimeRealityLabel")}: {m.reality}</p><p className="text-[10px] text-gray-500 mt-1 italic">📊 {m.evidence}</p></div></div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}