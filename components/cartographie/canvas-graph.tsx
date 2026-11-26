"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Move, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

import { useI18n } from "@/lib/i18n";
import type { Positions, Rotation } from "@/lib/cartographie/layout";
import { drawScene } from "@/lib/cartographie/render";
import type { ResolvedDocument } from "@/lib/cartographie/schema";

export interface CanvasGraphProps {
  document: ResolvedDocument;
  positions: Positions;
  /** "galaxy" autorise la rotation : c'est la vue 3D. */
  mode: "graph" | "galaxy";
  showLabels: boolean;
  onToggleLabels: () => void;
  showLegend: boolean;
  onToggleLegend: () => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  background: string;
  dark: boolean;
}

const ZOOM_STEP = 1.2;
const MIN_ZOOM = 0.15;
const MAX_ZOOM = 6;

/**
 * Toile interactive : zoom (molette ou boutons), deplacement (glisser), rotation
 * (glisser avec Maj ou bouton droit, en vue galaxie).
 *
 * Chaque controle porte un titre ET un raccourci visible (NF-UX-ACCESS-002) : un
 * bouton qui zoome sans dire qu'il zoome est un bouton mort pour qui ne survole
 * pas, et un raccourci non affiche n'existe pas.
 */
export function CanvasGraph({
  document,
  positions,
  mode,
  showLabels,
  onToggleLabels,
  showLegend,
  onToggleLegend,
  canvasRef,
  background,
  dark,
}: CanvasGraphProps) {
  const { t } = useI18n();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 800, height: 560 });
  const [zoom, setZoom] = useState(1);
  // La vue "graph" est plate : la valeur initiale depend du mode, et le parent
  // remonte le composant (`key={view}`) quand on change de vue, ce qui remet
  // cadrage et rotation a zero sans effet de bord ni rendu en cascade.
  const [rotation, setRotation] = useState<Rotation>(() =>
    mode === "galaxy" ? { x: 0.35, y: 0.6 } : { x: 0, y: 0 }
  );
  const [camera, setCamera] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ x: number; y: number; mode: "pan" | "rotate" } | null>(null);

  useEffect(() => {
    const element = wrapperRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSize({ width: Math.max(320, Math.round(width)), height: Math.max(320, Math.round(height)) });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = typeof window === "undefined" ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size.width * ratio);
    canvas.height = Math.round(size.height * ratio);
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawScene(ctx, document, positions, {
      width: size.width,
      height: size.height,
      rotation,
      zoom,
      showLabels,
      showLegend,
      background,
      dark,
      offset: camera,
    });
  }, [
    document,
    positions,
    rotation,
    zoom,
    camera,
    size,
    showLabels,
    showLegend,
    background,
    dark,
    canvasRef,
  ]);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLCanvasElement>) => {
      const rotate = mode === "galaxy" && (event.shiftKey || event.button === 2);
      dragRef.current = { x: event.clientX, y: event.clientY, mode: rotate ? "rotate" : "pan" };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [mode]
  );

  const handlePointerMove = useCallback((event: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (drag.mode === "rotate") {
      setRotation((previous) => ({ x: previous.x + dy * 0.008, y: previous.y + dx * 0.008 }));
      return;
    }
    setCamera((previous) => ({ x: previous.x + dx, y: previous.y + dy }));
  }, []);

  const handlePointerUp = useCallback((event: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setZoom((previous) => {
        const next = previous * (event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP);
        return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
      });
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [canvasRef]);

  const reset = useCallback(() => {
    setZoom(1);
    setCamera({ x: 0, y: 0 });
    setRotation(mode === "galaxy" ? { x: 0.35, y: 0.6 } : { x: 0, y: 0 });
  }, [mode]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setZoom((value) => Math.min(MAX_ZOOM, value * ZOOM_STEP))}
          title={t("cartographie.zoomIn")}
          aria-label={t("cartographie.zoomIn")}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <ZoomIn className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((value) => Math.max(MIN_ZOOM, value / ZOOM_STEP))}
          title={t("cartographie.zoomOut")}
          aria-label={t("cartographie.zoomOut")}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <ZoomOut className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={reset}
          title={t("cartographie.resetView")}
          aria-label={t("cartographie.resetView")}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-sm text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t("cartographie.resetView")}</span>
        </button>
        <button
          type="button"
          onClick={onToggleLabels}
          aria-pressed={showLabels}
          title={t("cartographie.toggleLabels")}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-sm text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          {showLabels ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
          <span className="hidden sm:inline">{t("cartographie.toggleLabels")}</span>
        </button>
        <button
          type="button"
          onClick={onToggleLegend}
          aria-pressed={showLegend}
          title={t("cartographie.toggleLegend")}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-sm text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          {showLegend ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
          <span className="hidden sm:inline">{t("cartographie.toggleLegend")}</span>
        </button>
        <span className="ml-auto hidden items-center gap-1.5 text-xs text-muted-foreground sm:inline-flex">
          <Move className="h-3.5 w-3.5" aria-hidden="true" />
          {mode === "galaxy" ? t("cartographie.hintGalaxy") : t("cartographie.hintGraph")}
        </span>
      </div>
      <div ref={wrapperRef} className="relative h-[420px] w-full overflow-hidden rounded-xl border border-border bg-card sm:h-[560px]">
        <canvas
          ref={canvasRef}
          className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onContextMenu={(event) => event.preventDefault()}
          role="img"
          aria-label={document.title || t("cartographie.title")}
        />
      </div>
    </div>
  );
}
