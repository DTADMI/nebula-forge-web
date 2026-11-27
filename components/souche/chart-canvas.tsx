"use client";

import { useEffect, useRef, useState } from "react";

import type { ChartSpec } from "@/lib/souche/engine/charts";
import { barRects, niceTicks, plotBox, projectPoints, specExtent } from "@/lib/souche/geometry";

/**
 * Rendu d'un graphique de Souche dans la vitrine.
 *
 * POURQUOI CE COMPOSANT EST LOCAL, ET PAS LA COPIE DE CELUI DU DEPOT SOUCHE
 * Celui du depot Souche dessine sur ses propres variables CSS. Ici, la vitrine a son
 * systeme de couleurs (Tailwind, mode clair et sombre) : recopier le composant aurait
 * apporte un rendu qui jure. Ce qui est copie, c'est la GEOMETRIE (pure, testee) ; le
 * dessin s'adapte au theme, comme n'importe quel composant du site.
 */
export function ChartCanvas({ spec, height = 220 }: { spec: ChartSpec; height?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(600);

  useEffect(() => {
    const element = wrapperRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setWidth(Math.max(240, Math.round(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    // La largeur vient du CSS : une largeur en dur ferait grandir le conteneur, donc la
    // mesure suivante (meme defaut corrige dans le depot de Souche).
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const styles = getComputedStyle(document.documentElement);
    const gridColor =
      styles.getPropertyValue("--border").trim() ||
      (document.documentElement.classList.contains("dark") ? "#26324a" : "#dbe2ee");
    const labelColor =
      styles.getPropertyValue("--muted-foreground").trim() ||
      (document.documentElement.classList.contains("dark") ? "#93a3bd" : "#54607a");

    const box = plotBox(width, height);
    const { x, y } = specExtent(spec);

    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.font = "11px ui-sans-serif, system-ui, sans-serif";
    ctx.fillStyle = labelColor;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    const yTicks = niceTicks(y, 4);
    const yStep = yTicks.length > 1 ? Math.abs((yTicks[1] ?? 0) - (yTicks[0] ?? 0)) : Math.abs(y.max - y.min);
    const yDecimals = decimalsFor(yStep);
    for (const tick of yTicks) {
      const [point] = projectPoints([{ x: x.min, y: tick }], x, y, box);
      if (!point) continue;
      ctx.beginPath();
      ctx.moveTo(box.x, point.y);
      ctx.lineTo(box.x + box.width, point.y);
      ctx.stroke();
      ctx.fillText(String(Number((Math.abs(tick) < 1e-9 ? 0 : tick).toFixed(yDecimals)).toLocaleString("fr-CA")), box.x - 6, point.y);
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const xTicks = niceTicks(x, 4);
    const xStep = xTicks.length > 1 ? Math.abs((xTicks[1] ?? 0) - (xTicks[0] ?? 0)) : Math.abs(x.max - x.min);
    for (const tick of xTicks) {
      const [point] = projectPoints([{ x: tick, y: y.min }], x, y, box);
      if (!point) continue;
      ctx.fillText(String(Number((Math.abs(tick) < 1e-9 ? 0 : tick).toFixed(decimalsFor(xStep)))), point.x, box.y + box.height + 6);
    }

    for (const series of spec.series) {
      if (series.points.length === 0) continue;
      ctx.strokeStyle = series.color;
      ctx.fillStyle = series.color;

      if (spec.kind === "bars") {
        for (const rect of barRects(series.points, x, y, box)) {
          ctx.globalAlpha = 0.85;
          ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
        }
        ctx.globalAlpha = 1;
        continue;
      }

      const projected = projectPoints(series.points, x, y, box);
      if (spec.kind === "scatter") {
        for (const point of projected) {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        continue;
      }

      if (spec.kind === "area") {
        ctx.globalAlpha = 0.18;
        ctx.beginPath();
        ctx.moveTo(projected[0]!.x, box.y + box.height);
        for (const point of projected) ctx.lineTo(point.x, point.y);
        ctx.lineTo(projected[projected.length - 1]!.x, box.y + box.height);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      projected.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();
    }
  }, [spec, width, height]);

  return (
    <figure className="flex min-w-0 flex-col gap-1">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 text-sm font-medium text-foreground">
        <span>{spec.title}</span>
        <span className="text-xs font-normal text-muted-foreground">
          {spec.xLabel} / {spec.yLabel}
        </span>
      </figcaption>
      <div ref={wrapperRef} className="w-full min-w-0">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${spec.title} : ${spec.xLabel} par ${spec.yLabel}`}
          className="block w-full rounded-lg border border-border bg-card"
        />
      </div>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs" aria-label="Legende">
        {spec.series.map((series) => (
          <li key={series.label} className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span aria-hidden="true" className="inline-block h-1.5 w-4 rounded-full" style={{ backgroundColor: series.color }} />
            {series.label}
          </li>
        ))}
      </ul>
      {spec.note ? <p className="text-xs leading-relaxed text-muted-foreground">{spec.note}</p> : null}
    </figure>
  );
}

function decimalsFor(step: number): number {
  if (!Number.isFinite(step) || step <= 0) return 2;
  return Math.min(4, Math.max(0, -Math.floor(Math.log10(step))));
}
