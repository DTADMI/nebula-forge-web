"use client";

import { useMemo, useState } from "react";
import {
  simulateInheritance,
  INHERITANCE_STATS,
  INHERITANCE_MYTHS,
  type InheritanceParams,
} from "@/lib/simulator/inheritance";
import { useI18n } from "@/lib/i18n";
import GlossaryTooltip from "@/components/ui/glossary-tooltip";

const fmtB = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}G` : `${n.toFixed(1)}M`);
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

function SliderRow({ label, value, min, max, step, unit = "", onChange, hint }: {
  label: string; value: number; min: number; max: number; step: number;
  unit?: string; onChange: (v: number) => void; hint?: string;
}) {
  return (
    <div className="py-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">{label}</span>
        <span className="text-xs font-mono text-gray-200">{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        title={hint ?? label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 mt-0.5 rounded-full appearance-none bg-gray-700 cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500"
      />
      {hint && <p className="text-[10px] text-gray-500 mt-0.5">{hint}</p>}
    </div>
  );
}

export default function InheritancePanel({ params, onChange }: {
  params: InheritanceParams; onChange: (p: InheritanceParams) => void;
}) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [showMyths, setShowMyths] = useState(false);

  const output = useMemo(() => simulateInheritance(params), [params]);
  const activeCount = [
    params.inheritanceTaxRate > 0,
    params.inheritanceGiftTax,
    params.inheritanceTrustClosure,
    params.inheritanceProgressive,
  ].filter(Boolean).length;

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🏛️</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300">
              <GlossaryTooltip term="inheritance-inequality">{t("simulator.inheritancePanel")}</GlossaryTooltip>
            </h3>
            <p className="text-xs text-gray-500">
              {activeCount > 0
                ? t("simulator.agriActiveCount").replace("{count}", String(activeCount))
                : t("simulator.agriInactive")}
            </p>
          </div>
        </div>
        <span className={`text-gray-500 text-sm transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>

      {expanded && (
        <div className="p-4 pt-0 space-y-4 overflow-x-auto">
          {/* ── Stats context ── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="bg-gray-800/40 rounded-lg px-2 py-1.5">
              <p className="text-[10px] text-gray-500">{t("simulator.inhTotalWealth")}</p>
              <p className="text-xs font-mono text-white">{fmtB(INHERITANCE_STATS.totalHouseholdWealth)}$</p>
            </div>
            <div className="bg-gray-800/40 rounded-lg px-2 py-1.5">
              <p className="text-[10px] text-gray-500">{t("simulator.inhAnnualTransfer")}</p>
              <p className="text-xs font-mono text-white">{fmtB(INHERITANCE_STATS.annualWealthTransfer)}$</p>
            </div>
            <div className="bg-gray-800/40 rounded-lg px-2 py-1.5">
              <p className="text-[10px] text-gray-500">{t("simulator.inhOECDTax")}</p>
              <p className="text-xs font-mono text-green-300">{INHERITANCE_STATS.oecdCountriesWithTax}/{INHERITANCE_STATS.oecdTotal}</p>
            </div>
            <div className="bg-gray-800/40 rounded-lg px-2 py-1.5">
              <p className="text-[10px] text-gray-500">{t("simulator.inhTaxableEstates")}</p>
              <p className="text-xs font-mono text-white">{fmtK(INHERITANCE_STATS.taxableEstates)}</p>
            </div>
          </div>

          {/* ── Main tax rate ── */}
          <div className="bg-gray-800/30 rounded-lg p-3">
            <SliderRow
              label={t("simulator.inhTaxRate")}
              value={params.inheritanceTaxRate}
              min={0} max={75} step={1} unit="%"
              onChange={(v) => onChange({ ...params, inheritanceTaxRate: v })}
              hint={t("simulator.inhTaxRateHint")}
            />
            <div className="flex items-center gap-4 mt-2 text-[10px] text-gray-500">
              <span>🇫🇷 FR 45%</span>
              <span>🇯🇵 JP 55%</span>
              <span>🇰🇷 KR 50%</span>
              <span>🇬🇧 UK 40%</span>
              <span className="text-red-400">🇨🇦 CA 0%</span>
            </div>
          </div>

          {/* ── Exemption threshold ── */}
          <SliderRow
            label={t("simulator.inhExemption")}
            value={params.inheritanceExemption}
            min={0} max={10_000_000} step={100000} unit="$"
            onChange={(v) => onChange({ ...params, inheritanceExemption: v })}
            hint={t("simulator.inhExemptionHint")}
          />

          {/* ── Progressive toggle ── */}
          <div className="bg-gray-800/30 rounded-lg p-3 space-y-2">
            <ToggleRow
              label={t("simulator.inhProgressive")}
              value={params.inheritanceProgressive}
              onChange={(v) => onChange({ ...params, inheritanceProgressive: v })}
              hint={t("simulator.inhProgressiveHint")}
            />
            {params.inheritanceProgressive && (
              <div className="pl-4 border-l border-gray-700 space-y-1">
                {params.inheritanceBrackets.map((b, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <span className="text-gray-500 w-16">&ge; {fmtK(b.threshold)}$</span>
                    <span className="text-gray-300 font-mono">{b.rate}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Loophole closures ── */}
          <div className="space-y-1">
            <h4 className="text-[11px] font-semibold text-purple-400 uppercase tracking-wider">🔒 {t("simulator.inhLoopholes")}</h4>
            <div className="bg-gray-800/30 rounded-lg px-3 py-1.5 space-y-1">
              <ToggleRow
                label={t("simulator.inhGiftTax")}
                value={params.inheritanceGiftTax}
                onChange={(v) => onChange({ ...params, inheritanceGiftTax: v })}
                hint={t("simulator.inhGiftTaxHint")}
              />
              {params.inheritanceGiftTax && (
                <SliderRow
                  label={t("simulator.inhGiftExclusion")}
                  value={params.inheritanceGiftExclusion}
                  min={0} max={2_000_000} step={50000} unit="$"
                  onChange={(v) => onChange({ ...params, inheritanceGiftExclusion: v })}
                />
              )}
              <ToggleRow
                label={t("simulator.inhTrustClosure")}
                value={params.inheritanceTrustClosure}
                onChange={(v) => onChange({ ...params, inheritanceTrustClosure: v })}
                hint={t("simulator.inhTrustClosureHint")}
              />
              <SliderRow
                label={t("simulator.inhOffshorePenalty")}
                value={params.inheritanceOffshorePenaltyRate}
                min={0} max={100} step={5} unit="%"
                onChange={(v) => onChange({ ...params, inheritanceOffshorePenaltyRate: v })}
                hint={t("simulator.inhOffshorePenaltyHint")}
              />
            </div>
          </div>

          {/* ── Protections ── */}
          <div className="space-y-1">
            <h4 className="text-[11px] font-semibold text-green-400 uppercase tracking-wider">🛡️ {t("simulator.inhProtections")}</h4>
            <div className="bg-gray-800/30 rounded-lg px-3 py-1.5 space-y-1">
              <ToggleRow
                label={t("simulator.inhFamilyBiz")}
                value={params.inheritanceFamilyBusinessExemption}
                onChange={(v) => onChange({ ...params, inheritanceFamilyBusinessExemption: v })}
                hint={t("simulator.inhFamilyBizHint")}
              />
              <ToggleRow
                label={t("simulator.inhPrimaryRes")}
                value={params.inheritancePrimaryResidenceExempt}
                onChange={(v) => onChange({ ...params, inheritancePrimaryResidenceExempt: v })}
                hint={t("simulator.inhPrimaryResHint")}
              />
              <ToggleRow
                label={t("simulator.inhCharity")}
                value={params.inheritanceCharityDeduction}
                onChange={(v) => onChange({ ...params, inheritanceCharityDeduction: v })}
                hint={t("simulator.inhCharityHint")}
              />
            </div>
          </div>

          {/* ── Output KPIs ── */}
          {params.inheritanceTaxRate > 0 && (
            <div className="border-t border-gray-800 pt-3 space-y-2">
              <h4 className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">📊 {t("simulator.inhOutputs")}</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <KpiBox label={t("simulator.inhRevenue")} value={`${fmtB(output.revenue)}$`} color="green" />
                <KpiBox label={t("simulator.inhEstatesTaxed")} value={fmtK(output.estatesTaxed)} color="blue" />
                <KpiBox label={t("simulator.inhExemptCoverage")} value={fmtPct(output.exemptionCoverage)} color="gray" />
                <KpiBox label={t("simulator.inhEffectiveRate")} value={fmtPct(output.effectiveRate)} color="yellow" />
                <KpiBox label={t("simulator.inhWealthConcentration")} value={`-${fmtPct(output.wealthConcentrationReduction)}`} color="red" />
                {output.offshoreLeakage > 0 && (
                  <KpiBox label={t("simulator.inhOffshoreLeak")} value={`-${fmtB(output.offshoreLeakage)}$`} color="red" />
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 text-[10px]">
                <div className="text-gray-500">{t("simulator.inhGiftRev")}: <span className="text-gray-300">{fmtB(output.giftTaxRevenue)}$</span></div>
                <div className="text-gray-500">{t("simulator.inhTrustRev")}: <span className="text-gray-300">{fmtB(output.trustClosureRevenue)}$</span></div>
                <div className="text-gray-500">{t("simulator.inhCharityInc")}: <span className="text-gray-300">{fmtB(output.charityIncentive)}$</span></div>
              </div>
            </div>
          )}

          {/* ── Myths ── */}
          <div className="border-t border-gray-800 pt-3">
            <button
              onClick={() => setShowMyths(!showMyths)}
              className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
            >
              {showMyths ? t("simulator.hideMyths") : t("simulator.showMyths")} 💡
            </button>
            {showMyths && (
              <div className="mt-2 space-y-2">
                {INHERITANCE_MYTHS.map((m, i) => (
                  <div key={i} className="bg-gray-800/30 rounded-lg px-3 py-2 text-xs">
                    <p className="text-red-400 font-semibold">❌ {m.myth}</p>
                    <p className="text-green-400 mt-1">✅ {m.fact}</p>
                    <p className="text-gray-500 mt-0.5 italic">{m.source}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function KpiBox({ label, value, color }: { label: string; value: string; color: string }) {
  const borderMap: Record<string, string> = {
    green: "border-green-700/50", blue: "border-blue-700/50",
    yellow: "border-yellow-700/50", red: "border-red-700/50", gray: "border-gray-700/50",
  };
  const textMap: Record<string, string> = {
    green: "text-green-300", blue: "text-blue-300",
    yellow: "text-yellow-300", red: "text-red-300", gray: "text-gray-300",
  };
  return (
    <div className={`bg-gray-800/40 rounded-lg border ${borderMap[color] || "border-gray-700/50"} px-2 py-1.5 text-center`}>
      <p className="text-[10px] text-gray-500">{label}</p>
      <p className={`text-xs font-mono font-semibold ${textMap[color] || "text-gray-300"}`}>{value}</p>
    </div>
  );
}