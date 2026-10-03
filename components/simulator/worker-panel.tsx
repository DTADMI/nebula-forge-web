"use client";

import { useMemo, useState } from "react";
import { simulateWorkerExploitation, EXPLOITATION_STATS, type WorkerExploitationOutput, DEFAULT_WORKER_EXPLOITATION } from "@/lib/simulator/worker-exploitation";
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

interface WorkerPanelProps {
  params: typeof DEFAULT_WORKER_EXPLOITATION;
  onChange: (p: typeof DEFAULT_WORKER_EXPLOITATION) => void;
}

export default function WorkerExploitationPanel({ params, onChange }: WorkerPanelProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [subTab, setSubTab] = useState<"params" | "stats">("params");

  const output: WorkerExploitationOutput = useMemo(() => simulateWorkerExploitation(params), [params]);

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🤝</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300"><GlossaryTooltip term="labor-exploitation">{t("simulator.workerPanel")}</GlossaryTooltip></h3>
            <p className="text-xs text-gray-500">{t("simulator.workerSubtitle")}</p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {/* Impact summary */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div className="bg-red-900/30 rounded-lg p-2 text-center">
              <p className="text-[10px] text-gray-400">{t("simulator.workerTheft")}</p>
              <p className="text-sm font-bold text-green-300">{fmtB(output.wageTheftEliminated)}</p>
            </div>
            <div className="bg-yellow-900/30 rounded-lg p-2 text-center">
              <p className="text-[10px] text-gray-400">{t("simulator.workerProtected")}</p>
              <p className="text-sm font-bold text-yellow-300">{fmtK(output.workersProtected)}</p>
            </div>
            <div className="bg-purple-900/30 rounded-lg p-2 text-center">
              <p className="text-[10px] text-gray-400">{t("simulator.workerScore")}</p>
              <p className="text-sm font-bold text-purple-300">{fmtPct(output.workerWellbeingScore)}</p>
            </div>
          </div>

          {/* Sub-tabs */}
          <div className="flex gap-1 border-b border-gray-800 pb-2">
            <button onClick={() => setSubTab("params")}
              className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "params" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>
              {t("simulator.workerReforms")}
            </button>
            <button onClick={() => setSubTab("stats")}
              className={`px-3 py-1 text-xs rounded-t transition-colors ${subTab === "stats" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}>
              {t("simulator.workerStats")}
            </button>
          </div>

          {subTab === "params" && (
            <div className="space-y-3">
              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-red-400 uppercase tracking-wider">⛓️ {t("simulator.workerTFWP")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.workerOpenPermits")} value={params.openWorkPermitsForAllTFW} onChange={(v) => onChange({ ...params, openWorkPermitsForAllTFW: v })} hint={t("simulator.workerOpenPermitsHint")} />
                  <ToggleRow label={t("simulator.workerPathCitizen")} value={params.tfwPathToCitizenship} onChange={(v) => onChange({ ...params, tfwPathToCitizenship: v })} hint={t("simulator.workerPathCitizenHint")} />
                  <ToggleRow label={t("simulator.workerRecruitBan")} value={params.recruitmentFeeBan} onChange={(v) => onChange({ ...params, recruitmentFeeBan: v })} hint={t("simulator.workerRecruitBanHint")} />
                  <ToggleRow label={t("simulator.workerInspections")} value={params.workplaceInspectionsIncrease} onChange={(v) => onChange({ ...params, workplaceInspectionsIncrease: v })} hint={t("simulator.workerInspectionsHint")} />
                </div>
                {output.tfwExploitationReduction > 0 && (
                  <p className="text-[10px] text-green-400 ml-1">
                    -{output.tfwExploitationReduction}% exploitation · {fmtK(output.tfwReleasedFromTiedPermits)}k TET libérés
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-orange-400 uppercase tracking-wider">💼 {t("simulator.workerPrecarious")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.workerGig")} value={params.gigWorkerEmployeeStatus} onChange={(v) => onChange({ ...params, gigWorkerEmployeeStatus: v })} hint={t("simulator.workerGigHint")} />
                  <ToggleRow label={t("simulator.workerAgency")} value={params.tempAgencyReform} onChange={(v) => onChange({ ...params, tempAgencyReform: v })} hint={t("simulator.workerAgencyHint")} />
                  <ToggleRow label={t("simulator.workerInterns")} value={params.banUnpaidInternships} onChange={(v) => onChange({ ...params, banUnpaidInternships: v })} hint={t("simulator.workerInternsHint")} />
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-[11px] font-semibold text-green-400 uppercase tracking-wider">🛡️ {t("simulator.workerProtections")}</h4>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow label={t("simulator.workerSickDays")} value={params.universalSickDays} onChange={(v) => onChange({ ...params, universalSickDays: v })} hint={t("simulator.workerSickDaysHint")} />
                  <ToggleRow label={t("simulator.workerPortable")} value={params.portableBenefits} onChange={(v) => onChange({ ...params, portableBenefits: v })} hint={t("simulator.workerPortableHint")} />
                  <ToggleRow label={t("simulator.workerLivingWage")} value={params.livingWageTarget} onChange={(v) => onChange({ ...params, livingWageTarget: v })} hint={t("simulator.workerLivingWageHint")} />
                  <ToggleRow label={t("simulator.workerAntiTheft")} value={params.antiWageTheftEnforcement} onChange={(v) => onChange({ ...params, antiWageTheftEnforcement: v })} hint={t("simulator.workerAntiTheftHint")} />
                  <ToggleRow label={t("simulator.workerPayTransp")} value={params.equalPayTransparency} onChange={(v) => onChange({ ...params, equalPayTransparency: v })} hint={t("simulator.workerPayTranspHint")} />
                </div>
                <div className="flex items-center justify-between text-xs px-1 mt-1">
                  <span className="text-gray-400">{t("simulator.workerMaxWeek")}</span>
                  <span className="text-gray-300 font-mono">{params.maxWorkWeek}h</span>
                </div>
                <input type="range" min={25} max={50} step={5} value={params.maxWorkWeek}
                  title={t("simulator.workerMaxWeek")}
                  onChange={(e) => onChange({ ...params, maxWorkWeek: Number(e.target.value) })}
                  className="w-full h-1 bg-gray-700 rounded-full accent-green-500" />
              </div>
            </div>
          )}

          {subTab === "stats" && (
            <div className="space-y-2">
              {EXPLOITATION_STATS.map((stat, i) => (
                <div key={i} className="flex items-start gap-2 bg-gray-800/30 rounded-lg p-2">
                  <span className="text-lg shrink-0">{stat.icon}</span>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-300">{stat.label}</p>
                    <p className="text-sm font-bold text-white">{stat.value}</p>
                    <p className="text-[10px] text-gray-500">{stat.source}</p>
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

export { DEFAULT_WORKER_EXPLOITATION };