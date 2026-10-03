"use client";

import { useState, useMemo } from "react";
import { GLOSSARY, GLOSSARY_BY_CATEGORY, type GlossaryCategory, type GlossaryTerm } from "@/lib/simulator/glossary";
import { useI18n } from "@/lib/i18n";
import Link from "next/link";

const CAT_EMOJIS: Record<GlossaryCategory, string> = {
  economics: "📈", taxation: "💰", inequality: "⚖️", communism: "🌹",
  publicServices: "🏥", ecology: "🌿", immigration: "🌍", labor: "🔧",
  technology: "💻", interprovincial: "🏛️", media: "📰",
};

export default function GlossaryPage() {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<GlossaryCategory>>(new Set());

  const filtered = useMemo(() => {
    if (!search.trim()) return GLOSSARY;
    const q = search.toLowerCase().trim();
    return GLOSSARY.filter((t) =>
      t.term.toLowerCase().includes(q) || t.shortDef.toLowerCase().includes(q) || t.id.includes(q)
    );
  }, [search]);

  const allCats = Object.keys(CAT_EMOJIS) as GlossaryCategory[];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="space-y-3">
        <Link href="/simulator" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
          {t("glossary.backToSimulator")}
        </Link>
        <h1 className="text-3xl font-bold">{t("glossary.title")}</h1>
        <p className="text-gray-400 max-w-2xl">{t("glossary.subtitle")}</p>
      </div>

      <div className="relative">
        <input
          type="search"
          value={search}
          title={t("glossary.searchTooltip")}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("glossary.searchPlaceholder")}
          className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-colors"
        />
        {search && (
          <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 p-1" aria-label="Effacer la recherche">✕</button>
        )}
      </div>

      {!search && (
        <div className="flex gap-2">
          <button onClick={() => setExpanded(new Set(allCats))} className="text-xs text-blue-400 hover:text-blue-300">{t("glossary.expandAll")}</button>
          <span className="text-gray-600">·</span>
          <button onClick={() => setExpanded(new Set())} className="text-xs text-blue-400 hover:text-blue-300">{t("glossary.collapseAll")}</button>
        </div>
      )}

      {search ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-400">{t("glossary.resultsFor").replace("{count}", String(filtered.length)).replace("{query}", search)}</p>
          {filtered.map((t2) => <TermCard key={t2.id} term={t2} />)}
        </div>
      ) : (
        <div className="space-y-2">
          {allCats.map((cat) => {
            const terms = GLOSSARY_BY_CATEGORY[cat] || [];
            if (terms.length === 0) return null;
            const catLabel = t(`glossary.categories.${cat}`);
            const isOpen = expanded.has(cat);
            const colorClasses: Record<string, string> = {
              economics: "border-blue-500/40 bg-blue-900/20",
              taxation: "border-yellow-500/40 bg-yellow-900/20",
              inequality: "border-red-500/40 bg-red-900/20",
              communism: "border-rose-500/40 bg-rose-900/20",
              publicServices: "border-green-500/40 bg-green-900/20",
              ecology: "border-emerald-500/40 bg-emerald-900/20",
              immigration: "border-purple-500/40 bg-purple-900/20",
              labor: "border-orange-500/40 bg-orange-900/20",
              technology: "border-cyan-500/40 bg-cyan-900/20",
              interprovincial: "border-indigo-500/40 bg-indigo-900/20",
              media: "border-teal-500/40 bg-teal-900/20",
            };
            return (
              <div key={cat} className={`rounded-lg border ${colorClasses[cat] || "border-gray-700 bg-gray-900/30"} overflow-hidden`}>
                <button
                  onClick={() => { const next = new Set(expanded); if (isOpen) next.delete(cat); else next.add(cat); setExpanded(next); }}
                  className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-white/5 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <span>{CAT_EMOJIS[cat]}</span>
                    <span>{catLabel}</span>
                    <span className="text-xs text-gray-500">({terms.length})</span>
                  </span>
                  <span className={`text-gray-400 transition-transform text-xs ${isOpen ? "rotate-180" : ""}`}>▼</span>
                </button>
                {isOpen && (
                  <div className="px-4 pb-3 space-y-3">
                    {terms.map((t2) => <TermCard key={t2.id} term={t2} compact />)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <footer className="text-xs text-gray-500 border-t border-gray-800 pt-4 space-y-1">
        <p>{t("glossary.footerCount1").replace("{count}", String(GLOSSARY.length))} · {t("glossary.footerCount2")}</p>
        <p>{t("glossary.footerSources")}</p>
      </footer>
    </div>
  );
}

function TermCard({ term: t2, compact = false }: { term: GlossaryTerm; compact?: boolean }) {
  return (
    <div id={t2.id} className="scroll-mt-20">
      <div className="flex items-start gap-2">
        <h3 className="text-sm font-semibold text-gray-200">{t2.term}</h3>
        <span className="shrink-0 text-xs text-gray-500 mt-0.5">{CAT_EMOJIS[t2.category]}</span>
      </div>
      <p className={`text-gray-400 leading-relaxed ${compact ? "text-xs mt-1" : "text-sm mt-1.5"}`}>
        {compact ? t2.shortDef : t2.fullDef}
      </p>
      {t2.seeAlso.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {t2.seeAlso.map((related) => {
            const rel = GLOSSARY.find((g) => g.id === related);
            if (!rel) return null;
            return (
              <a key={related} href={`#${related}`}
                className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-blue-400 hover:bg-gray-700 hover:text-blue-300 transition-colors"
              >→ {rel.term}</a>
            );
          })}
        </div>
      )}
      {t2.sources.length > 0 && !compact && (
        <div className="mt-2 text-xs text-gray-600">Sources : {t2.sources.join(" · ")}</div>
      )}
    </div>
  );
}