"use client";

import { type ReactNode, useState, useRef, useEffect, useCallback } from "react";
import { GLOSSARY_MAP, type GlossaryTerm } from "@/lib/simulator/glossary";
import { useI18n } from "@/lib/i18n";
import Link from "next/link";

/**
 * GlossaryTooltip — Tooltip inline pour les termes du glossaire.
 *
 * Desktop : hover → tooltip
 * Mobile : tap → tooltip (toggle on/off)
 * Contient : nom du terme, définition courte, lien vers la page glossaire.
 *
 * Usage :
 *   <GlossaryTooltip term="gini">Coefficient de Gini</GlossaryTooltip>
 *   <GlossaryTooltip term="ubi">revenu universel</GlossaryTooltip>
 */

interface GlossaryTooltipProps {
  term: string;       // id du terme dans GLOSSARY
  children: ReactNode; // contenu cliquable/hoverable
  side?: "top" | "bottom";
}

export default function GlossaryTooltip({ term, children, side = "top" }: GlossaryTooltipProps) {
  const { t } = useI18n();
  const entry: GlossaryTerm | undefined = GLOSSARY_MAP.get(term);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Fermer au clic extérieur
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        ref.current && !ref.current.contains(target) &&
        tooltipRef.current && !tooltipRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [open]);

  const toggle = useCallback(() => setOpen((o) => !o), []);

  if (!entry) {
    // Terme inconnu → rendu sans tooltip
    return <span className="border-b border-dotted border-gray-500 cursor-default">{children}</span>;
  }

  return (
    <span
      ref={ref}
      className="relative inline"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {/* Élément déclencheur */}
      <span
        onClick={toggle}
        className="border-b border-dotted border-blue-400/60 cursor-help text-inherit hover:border-blue-300 transition-colors"
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } }}
      >
        {children}
      </span>

      {/* Tooltip */}
      {open && (
        <div
          ref={tooltipRef}
          role="tooltip"
          className={`
            absolute z-50 w-72 max-w-[calc(100vw-2rem)] p-3
            bg-gray-900 border border-gray-700 rounded-lg shadow-xl
            text-left pointer-events-auto
            ${side === "top" ? "bottom-full mb-2" : "top-full mt-2"}
            left-1/2 -translate-x-1/2
          `}
        >
          <p className="text-xs font-semibold text-blue-300 mb-1">{entry.term}</p>
          <p className="text-xs text-gray-300 leading-relaxed">{entry.shortDef}</p>
          <Link
            href={`/glossaire#${entry.id}`}
            className="inline-block mt-2 text-xs text-blue-400 hover:text-blue-300 transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            {t("glossary.learnMore")}
          </Link>
        </div>
      )}
    </span>
  );
}