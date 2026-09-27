"use client";

import React, { useMemo, useState } from "react";
import { simulateCsgu } from "@/lib/simulator/csgu";
import type { CsguParams } from "@/lib/simulator/csgu";
import { useI18n } from "@/lib/i18n";

const F = (n: number): string => n >= 1000 ? (n/1000).toFixed(1)+"G$" : n.toFixed(1)+"M$";
const P = (n: number): string => n.toFixed(1)+"%";

export function CsguPanel({ params }: { params: CsguParams; onChange: (p: CsguParams) => void }) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const o = useMemo(() => simulateCsgu(params), [params]);
  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <div className="h-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500" />
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 text-left">
        <div className="flex items-center gap-2"><span className="text-lg">🏦</span><div><h3 className="text-sm font-semibold text-gray-300">{t("simulator.csguPanel")}</h3><p className="text-xs text-gray-500">{t("simulator.csguSubtitle")}</p></div></div>
        <span className={"text-gray-500 transition-transform "+(expanded?"rotate-90":"")}>▶</span>
      </button>
      {expanded && <CsguBody o={o} />}
    </div>
  );
}

function CsguBody({ o }: { o: ReturnType<typeof simulateCsgu> }) {
  const { t } = useI18n();
  return (
    <div className="px-4 pb-4 space-y-3 overflow-x-auto">
      <Ks o={o} />
    </div>
  );
}

function Ks({ o }: { o: ReturnType<typeof simulateCsgu> }) {
  const { t } = useI18n();
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      <Kpi label={t("simulator.csguRevenue")} value={F(o.totalRevenue)} color="cyan" />
      <Kpi label={t("simulator.csguImpact")} value={(o.netFiscalImpact>=0?"+":"")+F(o.netFiscalImpact)} color={o.netFiscalImpact>=0?"green":"red"} />
      <Kpi label={t("simulator.csguUbiMonthly")} value={o.ubiMonthlyAmount+"$"} color="green" />
      <Kpi label={t("simulator.medianRate")} value={P(o.medianWorkerEffectiveRate)} color="yellow" />
      <Kpi label={t("simulator.top1Rate")} value={P(o.top1EffectiveRate)} color="red" />
      <Kpi label={t("simulator.csguProgressivity")} value={o.progressivityScore+"/100"} color="blue" />
      <Kpi label={t("simulator.csguGdpShare")} value={P(o.socialContributionGDPShare)+" PIB"} color="cyan" />
      <Kpi label={t("simulator.csguGovernance")} value={o.workerGovernanceScore+"/100"} color="teal" />
      <Kpi label={t("simulator.csguBeneficiaries")} value={P(o.populationNetBenefiting)} color="green" />
    </div>
  );
}

function Kpi({ label, value, color }: { label: string; value: string; color: string }) {
  const m: Record<string,string> = { green:"border-green-700/50", blue:"border-blue-700/50", yellow:"border-yellow-700/50", red:"border-red-700/50", cyan:"border-cyan-700/50", teal:"border-teal-700/50" };
  const mt: Record<string,string> = { green:"text-green-300", blue:"text-blue-300", yellow:"text-yellow-300", red:"text-red-300", cyan:"text-cyan-300", teal:"text-teal-300" };
  return <div className={"bg-gray-800/40 rounded-lg border "+(m[color]||"border-gray-700/50")+" px-2 py-1.5 text-center"}><p className="text-[10px] text-gray-500">{label}</p><p className={"text-xs font-mono font-semibold "+(mt[color]||"text-gray-300")}>{value}</p></div>;
}