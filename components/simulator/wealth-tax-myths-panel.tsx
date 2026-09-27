"use client";

import { useState } from "react";
import {
  WEALTH_TAX_MYTHS,
  IN_KIND_TAX_PAYMENT,
  PROGRESSIVE_WEALTH_STRATEGIES,
  WEALTH_TAX_COUNTRY_MODELS,
} from "@/lib/simulator/wealth-tax-myths";
import { useI18n } from "@/lib/i18n";
import GlossaryTooltip from "@/components/ui/glossary-tooltip";
import { ResponsiveTable } from "@/components/ui/responsive-table";

export default function WealthTaxMythsPanel() {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<"myths" | "strategies" | "models" | "inkind">("myths");

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <div className="h-0.5 bg-gradient-to-r from-amber-600 to-purple-500" />
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">💰</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300">
              <GlossaryTooltip term="wealth-concentration">{t("simulator.wtmPanel")}</GlossaryTooltip>
            </h3>
            <p className="text-xs text-gray-500">{t("simulator.wtmSubtitle")}</p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3 overflow-x-auto">
          {/* Tab bar */}
          <div className="flex gap-1 border-b border-gray-800 pb-2">
            {(["myths", "inkind", "strategies", "models"] as const).map((tId) => (
              <button
                key={tId}
                onClick={() => setTab(tId)}
                className={`px-2.5 py-1 text-xs rounded-t transition-colors ${tab === tId ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"}`}
              >
                {t("simulator.wtm" + tId.charAt(0).toUpperCase() + tId.slice(1))}
              </button>
            ))}
          </div>

          {/* Tab: Myths */}
          {tab === "myths" && (
            <div className="space-y-2">
              {WEALTH_TAX_MYTHS.map((m) => (
                <div key={m.id} className="bg-gray-800/30 rounded-lg p-3 text-xs">
                  <p className="text-red-400 font-semibold">❌ {m.myth}</p>
                  <p className="text-green-400 mt-1">✅ {m.reality}</p>
                  <p className="text-gray-500 mt-1 italic">{m.source}</p>
                </div>
              ))}
            </div>
          )}

          {/* Tab: In-Kind Payment */}
          {tab === "inkind" && (
            <div className="space-y-3">
              <div className="bg-gray-800/30 rounded-lg p-3">
                <h4 className="text-sm font-semibold text-amber-300">{IN_KIND_TAX_PAYMENT.title}</h4>
                <p className="text-xs text-gray-300 mt-1">{IN_KIND_TAX_PAYMENT.summary}</p>
                <p className="text-xs text-gray-400 mt-1 italic">{IN_KIND_TAX_PAYMENT.mechanism}</p>
              </div>
              <div className="bg-red-900/20 border border-red-800/30 rounded-lg p-3">
                <h4 className="text-xs font-semibold text-red-400 uppercase tracking-wider">⚠️ {t("simulator.wtmRegressive")}</h4>
                <ul className="mt-1 space-y-1">
                  {IN_KIND_TAX_PAYMENT.regressive_nature.map((r, i) => (
                    <li key={i} className="text-xs text-red-300/80">{r}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-green-900/20 border border-green-800/30 rounded-lg p-3">
                <h4 className="text-xs font-semibold text-green-400 uppercase tracking-wider">✅ {t("simulator.wtmAlternatives")}</h4>
                <ul className="mt-1 space-y-1">
                  {IN_KIND_TAX_PAYMENT.alternatives.map((a, i) => (
                    <li key={i} className="text-xs text-green-300/80">{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Tab: Strategies */}
          {tab === "strategies" && (
            <div className="space-y-2">
              {PROGRESSIVE_WEALTH_STRATEGIES.map((s, i) => (
                <div key={i} className="bg-gray-800/30 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <span className="text-sm font-bold text-blue-400 shrink-0 w-5">{i + 1}.</span>
                    <div>
                      <p className="text-xs font-semibold text-gray-200">{s.strategy}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{s.description}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="text-[10px] bg-gray-700/50 px-1.5 py-0.5 rounded text-gray-300">⏱ {s.timeline}</span>
                      </div>
                      <p className="text-[10px] text-gray-500 mt-1 italic">📊 {s.evidence}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab: Country Models */}
          {tab === "models" && (
            <div>
              <ResponsiveTable
                label={t("simulator.wtmModels")}
                variant="dark"
                className="w-full text-xs"
              >
                <thead>
                  <tr className="border-b border-gray-700 text-gray-400">
                    <th className="text-left py-1.5 font-medium">{t("simulator.wtmCountry")}</th>
                    <th className="text-left py-1.5 font-medium">{t("simulator.wtmRate")}</th>
                    <th className="text-left py-1.5 font-medium">{t("simulator.wtmThreshold")}</th>
                    <th className="text-left py-1.5 font-medium">{t("simulator.wtmSince")}</th>
                    <th className="text-left py-1.5 font-medium">{t("simulator.wtmNotes")}</th>
                  </tr>
                </thead>
                <tbody>
                  {WEALTH_TAX_COUNTRY_MODELS.map((c, i) => (
                    <tr key={i} className="border-b border-gray-800/50 hover:bg-gray-800/20">
                      <td className="py-1 text-gray-200 font-medium">{c.country}</td>
                      <td className="py-1 text-blue-300 font-mono">{c.rate}</td>
                      <td className="py-1 text-gray-400">{c.threshold}</td>
                      <td className="py-1 text-gray-500">{c.since}</td>
                      <td className="py-1 text-gray-500 text-[10px]">{c.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </ResponsiveTable>
              <p className="text-[10px] text-gray-600 mt-2 italic">{t("simulator.wtmFootnote")}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}