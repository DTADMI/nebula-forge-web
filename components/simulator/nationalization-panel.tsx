"use client";

import { useMemo, useState } from "react";
import { SERVICES, type ServiceNationalization, simulateNationalizations, type NationalizationOutput } from "@/lib/simulator/nationalization";
import { useI18n } from "@/lib/i18n";
import GlossaryTooltip from "@/components/ui/glossary-tooltip";

// ──────────────────────────────────────────
// HELPERS
// ──────────────────────────────────────────

const fmtB = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}B` : `${n.toFixed(1)}G`);
const fmtK = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(0)}k` : `${n}`);
const fmtPct = (n: number) => `${n.toFixed(1)}%`;

function ServiceToggle({ svc, active, share, onToggle, onShareChange }: {
  svc: ServiceNationalization; active: boolean; share: number;
  onToggle: (v: boolean) => void; onShareChange: (v: number) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="py-2 border-b border-gray-800 last:border-0">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-300 flex items-center gap-1.5">
            <span>{svc.icon}</span>
            <span className="truncate">{svc.label}</span>
          </p>
          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{svc.description}</p>
        </div>
        <button
          onClick={() => onToggle(!active)}
          className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors mt-0.5 ${active ? "bg-green-600" : "bg-gray-600"}`}
          role="switch"
          aria-checked={active}
          aria-label={svc.label}
        >
          <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${active ? "translate-x-5" : "translate-x-0.5"}`} />
        </button>
      </div>
      {active && (
        <div className="mt-2 pl-6 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">{t("simulator.natServiceShare")}</span>
            <span className="tabular-nums text-gray-300 font-mono">{share}%</span>
          </div>
          <input
            type="range"
            min={svc.currentPublicPct}
            max={100}
            step={5}
            value={share}
            onChange={(e) => onShareChange(Number(e.target.value))}
            className="w-full h-1.5 bg-gray-700 rounded-full appearance-none cursor-pointer accent-green-500
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-green-400"
            aria-label={t("simulator.natServiceShare")}
          />
          <div className="flex justify-between text-[10px] text-gray-500">
            <span>{t("simulator.natCurrentShare")}: {svc.currentPublicPct}%</span>
            <span>{share > svc.currentPublicPct ? `+${share - svc.currentPublicPct}%` : "-"}</span>
          </div>
          {/* Mini KPI row */}
          <div className="grid grid-cols-3 gap-1.5 mt-1">
            <div className="bg-gray-800/50 rounded px-2 py-1 text-center">
              <p className="text-[10px] text-gray-400">{t("simulator.natRevenue")}</p>
              <p className="text-xs font-bold text-green-400 tabular-nums">
                {fmtB(svc.privateRevenue * (share - svc.currentPublicPct) / 100 * 0.15)}
              </p>
            </div>
            <div className="bg-gray-800/50 rounded px-2 py-1 text-center">
              <p className="text-[10px] text-gray-400">{t("simulator.natSavings")}</p>
              <p className="text-xs font-bold text-blue-400 tabular-nums">
                {fmtB(svc.potentialSavings * share / 100)}
              </p>
            </div>
            <div className="bg-gray-800/50 rounded px-2 py-1 text-center">
              <p className="text-[10px] text-gray-400">
                <GlossaryTooltip term="social-roi">{t("simulator.natSocialROI")}</GlossaryTooltip>
              </p>
              <p className="text-xs font-bold text-purple-400 tabular-nums">
                {"★".repeat(Math.round(svc.socialROI))}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────
// PANNEAU PRINCIPAL
// ──────────────────────────────────────────

interface NationalizationPanelProps {
  activeServices: Record<string, number>;   // serviceId → targetShare (0-100)
  onChange: (services: Record<string, number>) => void;
}

export default function NationalizationPanel({ activeServices, onChange }: NationalizationPanelProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);

  const output: NationalizationOutput = useMemo(() => {
    // Convert activeServices map to NationalizationParams
    const map = { ...activeServices };
    return simulateNationalizations({
      nationalizeRailways: (map.railways ?? 0) > 0,
      railwaysShare: map.railways ?? 100,
      nationalizeTransit: (map.transit ?? 0) > 0,
      transitShare: map.transit ?? 100,
      nationalizeHospitals: (map.hospitals ?? 0) > 0,
      hospitalShare: map.hospitals ?? 100,
      nationalizeHousing: (map["housing-construction"] ?? 0) > 0,
      housingConstructionShare: map["housing-construction"] ?? 100,
      socialHousingExpansion: (map["social-housing"] ?? 0) > 8,
      socialHousingTarget: map["social-housing"] ?? 8,
      nationalizeImmigrationServices: (map.immigration ?? 0) > 0,
      immigrationIntegrationShare: map.immigration ?? 100,
      nationalizeWater: (map.water ?? 0) > 0,
      waterShare: map.water ?? 100,
      nationalizeEnergy: (map.energy ?? 0) > 0,
      energyShare: map.energy ?? 100,
      nationalizeFarming: (map.farming ?? 0) > 0,
      farmingShare: map.farming ?? 50,
      nationalizeFoodDistribution: (map["food-distribution"] ?? 0) > 0,
      foodDistributionShare: map["food-distribution"] ?? 60,
      nationalizePharma: (map.pharma ?? 0) > 0,
      pharmaShare: map.pharma ?? 100,
      nationalizeDigital: (map["digital-infra"] ?? 0) > 0,
      digitalInfraShare: map["digital-infra"] ?? 80,
      nationalizeAi: (map["ai-public"] ?? 0) > 0,
      aiPublicShare: map["ai-public"] ?? 60,
    });
  }, [activeServices]);

  const toggleService = (id: string, active: boolean) => {
    const svc = SERVICES.find((s) => s.id === id);
    if (!svc) return;
    const next = { ...activeServices };
    if (active) {
      next[id] = svc.currentPublicPct > 0 ? 100 : svc.currentPublicPct + 50;
    } else {
      delete next[id];
    }
    onChange(next);
  };

  const setShare = (id: string, value: number) => {
    const next = { ...activeServices };
    next[id] = value;
    onChange(next);
  };

  const categories = useMemo(() => {
    const cats = new Map<string, ServiceNationalization[]>();
    for (const svc of SERVICES) {
      const existing = cats.get(svc.category) ?? [];
      existing.push(svc);
      cats.set(svc.category, existing);
    }
    return cats;
  }, []);

  const catNames: Record<string, string> = {
    infrastructure: t("simulator.natCatInfrastructure"),
    social: t("simulator.natCatSocial"),
    resources: t("simulator.natCatResources"),
    technology: t("simulator.natCatTechnology"),
  };

  const catIcons: Record<string, string> = {
    infrastructure: "🏗️",
    social: "🏥",
    resources: "🌿",
    technology: "💻",
  };

  // Compute total active count
  const activeCount = Object.keys(activeServices).length;

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      {/* Header with toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🏛️</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300">
              <GlossaryTooltip term="nationalization">{t("simulator.nationalizationPanel")}</GlossaryTooltip>
            </h3>
            <p className="text-xs text-gray-500">
              {activeCount > 0
                ? t("simulator.natActiveCount").replace("{count}", String(activeCount))
                : t("simulator.natInactive")}
            </p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {/* Impact summary bar */}
          {activeCount > 0 && (
            <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
              <div className="bg-green-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.natTotalRevenue")}</p>
                <p className="text-sm font-bold text-green-300 tabular-nums">{fmtB(output.totalRevenue + output.totalSavings)}</p>
              </div>
              <div className="bg-blue-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.natInvestment")}</p>
                <p className="text-sm font-bold text-blue-300 tabular-nums">{fmtB(output.totalInvestment)}</p>
              </div>
              <div className="bg-yellow-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.natJobs")}</p>
                <p className="text-sm font-bold text-yellow-300 tabular-nums">{fmtK(output.jobCreation)}</p>
              </div>
              <div className="bg-teal-900/30 rounded-lg p-2 text-center hidden md:block">
                <p className="text-[10px] text-gray-400">{t("simulator.natCO2")}</p>
                <p className="text-sm font-bold text-teal-300 tabular-nums">{output.co2Reduction} Mt</p>
              </div>
              <div className="bg-purple-900/30 rounded-lg p-2 text-center hidden md:block">
                <p className="text-[10px] text-gray-400">
                  <GlossaryTooltip term="social-roi">{t("simulator.natSocialImpact")}</GlossaryTooltip>
                </p>
                <p className="text-sm font-bold text-purple-300 tabular-nums">{fmtPct(output.socialImpactScore)}</p>
              </div>
            </div>
          )}

          {/* Service categories */}
          {Array.from(categories.entries()).map(([cat, services]) => (
            <div key={cat} className="space-y-1">
              <h4 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <span>{catIcons[cat] ?? ""}</span>
                {catNames[cat] ?? cat}
              </h4>
              <div className="bg-gray-800/30 rounded-lg px-3 divide-y divide-gray-800">
                {services.map((svc) => (
                  <ServiceToggle
                    key={svc.id}
                    svc={svc}
                    active={(activeServices[svc.id] ?? 0) > svc.currentPublicPct}
                    share={activeServices[svc.id] ?? svc.currentPublicPct}
                    onToggle={(v) => toggleService(svc.id, v)}
                    onShareChange={(v) => setShare(svc.id, v)}
                  />
                ))}
              </div>
            </div>
          ))}

          <p className="text-[10px] text-gray-500 italic">
            {t("simulator.natMethodology")}
          </p>
        </div>
      )}
    </div>
  );
}

/** Helper: compute total revenue from a services map (used by engine integration) */
export function computeServicesRevenue(activeServices: Record<string, number>): {
  revenue: number; savings: number; total: number;
} {
  if (Object.keys(activeServices).length === 0) return { revenue: 0, savings: 0, total: 0 };
  const map = { ...activeServices };
  const out = simulateNationalizations({
    nationalizeRailways: (map.railways ?? 0) > 0, railwaysShare: map.railways ?? 100,
    nationalizeTransit: (map.transit ?? 0) > 0, transitShare: map.transit ?? 100,
    nationalizeHospitals: (map.hospitals ?? 0) > 0, hospitalShare: map.hospitals ?? 100,
    nationalizeHousing: (map["housing-construction"] ?? 0) > 0, housingConstructionShare: map["housing-construction"] ?? 100,
    socialHousingExpansion: (map["social-housing"] ?? 0) > 8, socialHousingTarget: map["social-housing"] ?? 8,
    nationalizeImmigrationServices: (map.immigration ?? 0) > 0, immigrationIntegrationShare: map.immigration ?? 100,
    nationalizeWater: (map.water ?? 0) > 0, waterShare: map.water ?? 100,
    nationalizeEnergy: (map.energy ?? 0) > 0, energyShare: map.energy ?? 100,
    nationalizeFarming: (map.farming ?? 0) > 0, farmingShare: map.farming ?? 50,
    nationalizeFoodDistribution: (map["food-distribution"] ?? 0) > 0, foodDistributionShare: map["food-distribution"] ?? 60,
    nationalizePharma: (map.pharma ?? 0) > 0, pharmaShare: map.pharma ?? 100,
    nationalizeDigital: (map["digital-infra"] ?? 0) > 0, digitalInfraShare: map["digital-infra"] ?? 80,
    nationalizeAi: (map["ai-public"] ?? 0) > 0, aiPublicShare: map["ai-public"] ?? 60,
  });
  return { revenue: out.totalRevenue, savings: out.totalSavings, total: out.totalRevenue + out.totalSavings };
}