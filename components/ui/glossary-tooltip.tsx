"use client";

import { type ReactNode, useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { GLOSSARY_MAP, type GlossaryTerm } from "@/lib/simulator/glossary";
import { useI18n } from "@/lib/i18n";
import Link from "next/link";

/**
 * GlossaryTooltip - Inline tooltip that renders via portal to avoid clipping.
 *
 * Desktop : hover → tooltip (debounced hide to prevent flickering)
 * Mobile : tap → tooltip (toggle on/off)
 * Portal-rendered : escapes overflow:hidden parents, z-index: 9999
 *
 * Usage :
 *   <GlossaryTooltip term="gini">Coefficient de Gini</GlossaryTooltip>
 *   <GlossaryTooltip term="ubi">revenu universel</GlossaryTooltip>
 */

interface GlossaryTooltipProps {
  term: string;
  children: ReactNode;
  side?: "top" | "bottom";
  className?: string;
}

const HIDE_DELAY_MS = 200; // debounce before hiding to prevent flicker

export default function GlossaryTooltip({ term, children, side = "top", className }: GlossaryTooltipProps) {
  const { t } = useI18n();
  const entry: GlossaryTerm | undefined = GLOSSARY_MAP.get(term);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [ready, setReady] = useState(false);

  // Calculate position on open (portal needs absolute coords)
  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const tooltipWidth = 288; // w-72
    const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1280;
    // Center on trigger, clamp to viewport edges (16px margin)
    let left = rect.left + rect.width / 2;
    left = Math.max(tooltipWidth / 2 + 16, Math.min(viewportWidth - tooltipWidth / 2 - 16, left));
    const top = side === "top" ? rect.top - 10 : rect.bottom + 10;
    setPosition({ top, left });
    setReady(true);
  }, [side]);

  // Show - cancel any pending hide
  const show = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setOpen(true);
    requestAnimationFrame(() => {
      updatePosition();
    });
  }, [updatePosition]);

  // Hide - debounced to allow mouse to reach tooltip portal
  const hide = useCallback(() => {
    hideTimerRef.current = setTimeout(() => {
      setOpen(false);
      setReady(false);
    }, HIDE_DELAY_MS);
  }, []);

  // Cancel hide timer on unmount
  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  // Reposition on scroll/resize
  useEffect(() => {
    if (!open) return;
    const handler = () => updatePosition();
    window.addEventListener("scroll", handler, { passive: true });
    window.addEventListener("resize", handler);
    return () => {
      window.removeEventListener("scroll", handler);
      window.removeEventListener("resize", handler);
    };
  }, [open, updatePosition]);

  // Close on outside click (not on the trigger OR the tooltip)
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      const hitTrigger = triggerRef.current?.contains(target);
      const hitTooltip = tooltipRef.current?.contains(target);
      if (!hitTrigger && !hitTooltip) {
        setOpen(false);
        setReady(false);
      }
    };
    const id = setTimeout(() => {
      document.addEventListener("mousedown", handler);
      document.addEventListener("touchstart", handler, { passive: true });
    }, 0);
    return () => {
      clearTimeout(id);
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [open]);

  const toggle = useCallback(() => setOpen((o) => !o), []);

  if (!entry) {
    return (
      <span className={`border-b border-dotted border-gray-500 cursor-default ${className ?? ""}`}>
        {children}
      </span>
    );
  }

  return (
    <>
      <span
        ref={triggerRef}
        className={`relative inline ${className ?? ""}`}
        onMouseEnter={show}
        onMouseLeave={hide}
      >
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
      </span>

      {open && ready && typeof document !== "undefined" && createPortal(
        <div
          ref={tooltipRef}
          role="tooltip"
          className="fixed z-[9999] w-72 max-w-[calc(100vw-2rem)] p-3 bg-gray-900 border border-gray-700 rounded-lg shadow-xl text-left pointer-events-auto"
          style={{
            top: `${position.top}px`,
            left: `${position.left}px`,
            transform: `translate(-50%, ${side === "top" ? "-100%" : "0"})`,
          }}
          onMouseEnter={() => {
            // Cancel hide when mouse enters the tooltip itself
            if (hideTimerRef.current) {
              clearTimeout(hideTimerRef.current);
              hideTimerRef.current = null;
            }
          }}
          onMouseLeave={hide}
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
        </div>,
        document.body
      )}
    </>
  );
}