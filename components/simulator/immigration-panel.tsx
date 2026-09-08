"use client";

import { useMemo, useState } from "react";
import { simulateImmigration, IMMIGRATION_MYTHS, type ImmigrationOutput, DEFAULT_IMMIGRATION } from "@/lib/simulator/immigration";
import { useI18n } from "@/lib/i18n";
import GlossaryTooltip from "@/components/ui/glossary-tooltip";

const fmtB = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}B` : `${n.toFixed(1)}G`);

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

interface ImmigrationPanelProps {
  params: typeof DEFAULT_IMMIGRATION;
  onChange: (p: typeof DEFAULT_IMMIGRATION) => void;
}

export default function ImmigrationPanel({ params, onChange }: ImmigrationPanelProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [subTab, setSubTab] = useState<"params" | "myths">("params");

  const output: ImmigrationOutput = useMemo(() => simulateImmigration(params), [params]);

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🌍</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300"><GlossaryTooltip term="immigration-economic">{t("simulator.immigrationPanel")}</GlossaryTooltip></h3>
            <p className="text-xs text-gray-500">{t("simulator.immigrationSubtitle")}</p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {/* Impact summary */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div className="bg-green-900/30 rounded-lg p-2 text-center">
              <p className="text-[10px] text-gray-400">{t("simulator.immGDP")}</p>
              <p className="text-sm font-bold text-green-300">{fmtB(output.gdpContribution)}</p>
            </div>
            <div className="bg-blue-900/30 rounded-lg p-2 text-center">
              <p className="text-[10px] text-gray-400">{t("simulator.immTaxRev")}</p>
              <p className="text-sm font-bold text-blue-300">{fmtB(output.taxRevenueContribution)}</p>
            </div>
            <div className="bg-purple-900/30 rounded-lg p-2 text-center">
              <p className="text-[10px] text-gray-400">{t("simulator.immDependency")}</p>
              <p className="text-sm font-bold text-purple-300">
                {output.dependencyRatioWithout}%→{output.dependencyRatioWith}%
              </p>
            </div>
          </div>

          {/* Sub-tabs */}
          <div className="flex gap-1 border-b border-gray-800 pb-2">
            <button onClick={() => setSubTab("params")}
              className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "params" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>
              {t("simulator.immParams")}
            </button>
            <button onClick={() => setSubTab("myths")}
              className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "myths" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>
              {t("simulator.immMyths")}
            </button>
          </div>

          {subTab === "params" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{t("simulator.immTargets")}</h4>
                <div className="space-y-1.5 bg-gray-800/30 rounded-lg p-3">
                  {(["annualPermanentResidents", "annualTemporaryWorkers", "annualInternationalStudents"] as const).map((key) => {
                    const labels: Record<string, string> = {
                      annualPermanentResidents: t("simulator.immPR"),
                      annualTemporaryWorkers: t("simulator.immTFW"),
                      annualInternationalStudents: t("simulator.immStudents"),
                    };
                    return (
                      <div key={key} className="flex items-center justify-between text-xs">
                        <span className="text-gray-300">{labels[key]}</span>
                        <span className="text-gray-400 font-mono">{params[key]}k</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-red-400 uppercase tracking-wider">{t("simulator.immTFWReform")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.immAbolishTied")} value={params.abolishTiedWorkPermits} onChange={(v) => onChange({ ...params, abolishTiedWorkPermits: v })} hint={t("simulator.immAbolishTiedHint")} />
                  <ToggleRow label={t("simulator.immOpenPermits")} value={params.openWorkPermitsTFW} onChange={(v) => onChange({ ...params, openWorkPermitsTFW: v })} hint={t("simulator.immOpenPermitsHint")} />
                  <ToggleRow label={t("simulator.immPathPR")} value={params.pathToPRforTFW} onChange={(v) => onChange({ ...params, pathToPRforTFW: v })} hint={t("simulator.immPathPRHint")} />
                </div>
                {output.exploitationReduction > 0 && (
                  <p className="text-[10px] text-green-400 ml-1">
                    -{output.exploitationReduction}% exploitation · {output.wageTheftRecovered}M$ salaires récupérés
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">{t("simulator.immIntegration")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.immCredentials")} value={params.credentialRecognition} onChange={(v) => onChange({ ...params, credentialRecognition: v })} hint={t("simulator.immCredentialsHint")} />
                  <ToggleRow label={t("simulator.immAntiDiscrim")} value={params.antiDiscriminationLaws} onChange={(v) => onChange({ ...params, antiDiscriminationLaws: v })} hint={t("simulator.immAntiDiscrimHint")} />
                </div>
              </div>
            </div>
          )}

          {subTab === "myths" && (
            <div className="space-y-3">
              {IMMIGRATION_MYTHS.map((myth) => (
                <div key={myth.id} className="bg-gray-800/30 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <span className="text-lg shrink-0">{myth.icon}</span>
                    <div>
                      <p className="text-xs font-semibold text-red-400">❌ {t("simulator.immMythLabel")}: {myth.myth}</p>
                      <p className="text-xs font-semibold text-green-400 mt-1">✅ {t("simulator.immRealityLabel")}: {myth.reality}</p>
                      <p className="text-[10px] text-gray-500 mt-1 italic">{t("simulator.immEvidenceLabel")}: {myth.evidence}</p>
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

export { DEFAULT_IMMIGRATION };