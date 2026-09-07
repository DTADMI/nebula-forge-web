"use client";

import { useState, useMemo } from "react";
import { GLOSSARY, GLOSSARY_BY_CATEGORY, type GlossaryCategory, type GlossaryTerm } from "@/lib/simulator/glossary";
import Link from "next/link";

const CATEGORY_LABELS: Record<GlossaryCategory, { label: string; emoji: string; color: string }> = {
  economics:        { label: "Économie", emoji: "📈", color: "border-blue-500/40 bg-blue-900/20" },
  taxation:         { label: "Fiscalité", emoji: "💰", color: "border-yellow-500/40 bg-yellow-900/20" },
  inequality:       { label: "Inégalités", emoji: "⚖️", color: "border-red-500/40 bg-red-900/20" },
  communism:        { label: "Communisme & Alternatives", emoji: "🌹", color: "border-rose-500/40 bg-rose-900/20" },
  publicServices:   { label: "Services publics", emoji: "🏥", color: "border-green-500/40 bg-green-900/20" },
  ecology:          { label: "Écologie", emoji: "🌿", color: "border-emerald-500/40 bg-emerald-900/20" },
  immigration:      { label: "Immigration", emoji: "🌍", color: "border-purple-500/40 bg-purple-900/20" },
  labor:            { label: "Travail", emoji: "🔧", color: "border-orange-500/40 bg-orange-900/20" },
  technology:       { label: "Souveraineté numérique", emoji: "💻", color: "border-cyan-500/40 bg-cyan-900/20" },
  interprovincial:  { label: "Interprovincial", emoji: "🏛️", color: "border-indigo-500/40 bg-indigo-900/20" },
};

export default function GlossaryPage() {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<GlossaryCategory>>(new Set());

  const filtered = useMemo(() => {
    if (!search.trim()) return GLOSSARY;
    const q = search.toLowerCase().trim();
    return GLOSSARY.filter(
      (t) =>
        t.term.toLowerCase().includes(q) ||
        t.shortDef.toLowerCase().includes(q) ||
        t.fullDef.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
    );
  }, [search]);

  const toggleCategory = (cat: GlossaryCategory) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat); else next.add(cat);
      return next;
    });
  };

  const expandAll = () => {
    const cats = Object.keys(CATEGORY_LABELS) as GlossaryCategory[];
    setExpanded(new Set(cats));
  };
  const collapseAll = () => setExpanded(new Set());

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      {/* ── Header ── */}
      <div className="space-y-3">
        <Link href="/simulator" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
          ← Retour au simulateur
        </Link>
        <h1 className="text-3xl font-bold">Glossaire</h1>
        <p className="text-gray-400 max-w-2xl">
          Définitions des termes économiques, philosophiques et conceptuels utilisés dans les simulateurs. 
          Chaque terme est sourcé et relié aux concepts voisins.
        </p>
      </div>

      {/* ── Search ── */}
      <div className="relative">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un terme… (Gini, UBI, nationalisation…)"
          className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-gray-200 
            placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50
            transition-colors"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 p-1"
            aria-label="Effacer la recherche"
          >
            ✕
          </button>
        )}
      </div>

      {/* ── Expand/Collapse all ── */}
      {!search && (
        <div className="flex gap-2">
          <button onClick={expandAll} className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
            Tout déplier
          </button>
          <span className="text-gray-600">·</span>
          <button onClick={collapseAll} className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
            Tout replier
          </button>
        </div>
      )}

      {/* ── Category accordions ── */}
      {search ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-400">{filtered.length} résultat(s) pour « {search} »</p>
          {filtered.map((t) => (
            <TermCard key={t.id} term={t} />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {(Object.keys(CATEGORY_LABELS) as GlossaryCategory[]).map((cat) => {
            const terms = GLOSSARY_BY_CATEGORY[cat] || [];
            if (terms.length === 0) return null;
            const info = CATEGORY_LABELS[cat];
            const isOpen = expanded.has(cat);
            return (
              <div key={cat} className={`rounded-lg border ${info.color} overflow-hidden transition-all`}>
                <button
                  onClick={() => toggleCategory(cat)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-white/5 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <span>{info.emoji}</span>
                    <span>{info.label}</span>
                    <span className="text-xs text-gray-500">({terms.length})</span>
                  </span>
                  <span className={`text-gray-400 transition-transform text-xs ${isOpen ? "rotate-180" : ""}`}>
                    ▼
                  </span>
                </button>
                {isOpen && (
                  <div className="px-4 pb-3 space-y-3">
                    {terms.map((t) => (
                      <TermCard key={t.id} term={t} compact />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Footer ── */}
      <footer className="text-xs text-gray-500 border-t border-gray-800 pt-4 space-y-1">
        <p>{GLOSSARY.length} termes définis · 10 catégories</p>
        <p>
          Sources : Statistique Canada, OCDE, OIT, ONU, PBO Canada, Revenu Québec, ARC, FAO, 
          World Inequality Lab, Tax Justice Network, Amnesty International, Canadian Shield Institute, Gaia-X, et autres.
        </p>
      </footer>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// TermCard — affiche un terme (full ou compact)
// ────────────────────────────────────────────────────────────

function TermCard({ term: t, compact = false }: { term: GlossaryTerm; compact?: boolean }) {
  return (
    <div id={t.id} className="scroll-mt-20">
      <div className="flex items-start gap-2">
        <h3 className="text-sm font-semibold text-gray-200">
          {t.term}
        </h3>
        <span className="shrink-0 text-xs text-gray-500 mt-0.5">
          {CATEGORY_LABELS[t.category]?.emoji}
        </span>
      </div>
      <p className={`text-gray-400 leading-relaxed ${compact ? "text-xs mt-1" : "text-sm mt-1.5"}`}>
        {compact ? t.shortDef : t.fullDef}
      </p>
      {t.seeAlso.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {t.seeAlso.map((related) => {
            const rel = GLOSSARY.find((g) => g.id === related);
            if (!rel) return null;
            return (
              <a
                key={related}
                href={`#${related}`}
                className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-blue-400 hover:bg-gray-700 hover:text-blue-300 transition-colors"
              >
                → {rel.term}
              </a>
            );
          })}
        </div>
      )}
      {t.sources.length > 0 && !compact && (
        <div className="mt-2 text-xs text-gray-600">
          Sources : {t.sources.join(" · ")}
        </div>
      )}
    </div>
  );
}