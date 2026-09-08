"use client";

import { useMemo, useState } from "react";
import { simulateDigitalSovereignty, type DigitalSovereigntyOutput, DEFAULT_DIGITAL } from "@/lib/simulator/digital-sovereignty";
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

interface DigitalSovereigntyPanelProps {
  params: typeof DEFAULT_DIGITAL;
  onChange: (p: typeof DEFAULT_DIGITAL) => void;
}

export default function DigitalSovereigntyPanel({ params, onChange }: DigitalSovereigntyPanelProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);

  const output: DigitalSovereigntyOutput = useMemo(() => simulateDigitalSovereignty(params), [params]);

  const activeCount = [
    params.crownCorpDataCenters, params.gaiaxCompliance, params.localGovHosting,
    params.fossPublicAdministration, params.fossEducation, params.openDocumentStandards,
    params.publicAIFoundation, params.publicAIComputeCluster,
    params.municipalBroadband, params.netNeutralityEnforcement,
    params.dataResidencyLaw, params.techTalentRetention, params.interprovincialTechPartnership,
  ].filter(Boolean).length;

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <button onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left">
        <div className="flex items-center gap-2">
          <span className="text-lg">💻</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300"><GlossaryTooltip term="digital-sovereignty">{t("simulator.digitalPanel")}</GlossaryTooltip></h3>
            <p className="text-xs text-gray-500">
              {activeCount > 0 ? t("simulator.digiActiveCount").replace("{count}", String(activeCount)) : t("simulator.digiInactive")}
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
                <p className="text-[10px] text-gray-400">{t("simulator.digiSovereign")}</p>
                <p className="text-sm font-bold text-green-300">{fmtPct(output.sovereignCapacity)}</p>
              </div>
              <div className="bg-blue-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.digiUSDep")}</p>
                <p className="text-sm font-bold text-blue-300">{fmtPct(output.usCloudDependency)}</p>
              </div>
              <div className="bg-yellow-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.digiJobs")}</p>
                <p className="text-sm font-bold text-yellow-300">{fmtK(output.localTechJobsCreated)}</p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="space-y-1">
              <h4 className="text-[11px] font-semibold text-purple-400 uppercase tracking-wider">🏗️ {t("simulator.digiInfra")}</h4>
              <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                <ToggleRow label={t("simulator.digiCrownCorp")} value={params.crownCorpDataCenters} onChange={(v) => onChange({ ...params, crownCorpDataCenters: v })} hint={t("simulator.digiCrownCorpHint")} />
                <ToggleRow label={t("simulator.digiGaiax")} value={params.gaiaxCompliance} onChange={(v) => onChange({ ...params, gaiaxCompliance: v })} hint={t("simulator.digiGaiaxHint")} />
                <ToggleRow label={t("simulator.digiLocalHost")} value={params.localGovHosting} onChange={(v) => onChange({ ...params, localGovHosting: v })} hint={t("simulator.digiLocalHostHint")} />
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-[11px] font-semibold text-green-400 uppercase tracking-wider">📂 {t("simulator.digiFoss")}</h4>
              <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                <ToggleRow label={t("simulator.digiFossAdmin")} value={params.fossPublicAdministration} onChange={(v) => onChange({ ...params, fossPublicAdministration: v })} hint={t("simulator.digiFossAdminHint")} />
                <ToggleRow label={t("simulator.digiFossEdu")} value={params.fossEducation} onChange={(v) => onChange({ ...params, fossEducation: v })} hint={t("simulator.digiFossEduHint")} />
                <ToggleRow label={t("simulator.digiOpenDoc")} value={params.openDocumentStandards} onChange={(v) => onChange({ ...params, openDocumentStandards: v })} hint={t("simulator.digiOpenDocHint")} />
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-[11px] font-semibold text-pink-400 uppercase tracking-wider">🤖 {t("simulator.digiAI")}</h4>
              <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                <ToggleRow label={t("simulator.digiPublicAI")} value={params.publicAIFoundation} onChange={(v) => onChange({ ...params, publicAIFoundation: v })} hint={t("simulator.digiPublicAIHint")} />
                <ToggleRow label={t("simulator.digiAICompute")} value={params.publicAIComputeCluster} onChange={(v) => onChange({ ...params, publicAIComputeCluster: v })} hint={t("simulator.digiAIComputeHint")} />
                <ToggleRow label={t("simulator.digiTalent")} value={params.techTalentRetention} onChange={(v) => onChange({ ...params, techTalentRetention: v })} hint={t("simulator.digiTalentHint")} />
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider">🌐 {t("simulator.digiInternet")}</h4>
              <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                <ToggleRow label={t("simulator.digiMuniBB")} value={params.municipalBroadband} onChange={(v) => onChange({ ...params, municipalBroadband: v })} hint={t("simulator.digiMuniBBHint")} />
                <ToggleRow label={t("simulator.digiNetNeutrality")} value={params.netNeutralityEnforcement} onChange={(v) => onChange({ ...params, netNeutralityEnforcement: v })} hint={t("simulator.digiNetNeutralityHint")} />
                <ToggleRow label={t("simulator.digiDataRes")} value={params.dataResidencyLaw} onChange={(v) => onChange({ ...params, dataResidencyLaw: v })} hint={t("simulator.digiDataResHint")} />
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-[11px] font-semibold text-teal-400 uppercase tracking-wider">🤝 {t("simulator.digiInterprov")}</h4>
              <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                <ToggleRow label={t("simulator.digiInterprovPartner")} value={params.interprovincialTechPartnership} onChange={(v) => onChange({ ...params, interprovincialTechPartnership: v })} hint={t("simulator.digiInterprovPartnerHint")} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export { DEFAULT_DIGITAL };