import { fitView, type Positions } from "./layout";
import { limit } from "./limits";
import { drawScene } from "./render";
import type { ResolvedDocument } from "./schema";

/**
 * Sorties du visualiseur : image (PNG, JPEG) et fichier de donnees.
 *
 * L'image est rendue sur une toile HORS ECRAN, a une taille fixe. Sans cela,
 * exporter depuis la vue tableau ne produirait rien, ou pire, exporterait la
 * toile d'une autre vue : une image qui ne correspond pas a ce qu'on regarde est
 * un mensonge silencieux, pas un detail d'ergonomie.
 */

export const EXPORT_WIDTH = limit("export.width");
export const EXPORT_HEIGHT = limit("export.height");

export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadText(filename: string, text: string, mime: string): void {
  downloadBlob(filename, new Blob([text], { type: `${mime};charset=utf-8` }));
}

export interface RenderImageOptions {
  positions: Positions;
  showLabels: boolean;
  showLegend: boolean;
  background: string;
  dark: boolean;
  rotation: { x: number; y: number };
  nodeSize?: number;
  edgeThickness?: number;
  showEdgeLabels?: boolean;
}

export async function renderImageBlob(
  document: ResolvedDocument,
  options: RenderImageOptions,
  mime: "image/png" | "image/jpeg"
): Promise<Blob | null> {
  const canvas = window.document.createElement("canvas");
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  drawScene(ctx, document, options.positions, {
    width: EXPORT_WIDTH,
    height: EXPORT_HEIGHT,
    rotation: options.rotation,
    // Sans cadrage, un export a zoom 1 coupait la moitie des noeuds d'un document
    // etale, et sans recentrage il coupait le cote oppose au centre du monde.
    ...(() => {
      const view = fitView(options.positions, EXPORT_WIDTH, EXPORT_HEIGHT);
      return { zoom: view.zoom, offset: view.offset };
    })(),
    showLabels: options.showLabels,
    showLegend: options.showLegend,
    background: options.background,
    dark: options.dark,
    nodeSize: options.nodeSize,
    edgeThickness: options.edgeThickness,
    showEdgeLabels: options.showEdgeLabels,
  });

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((value) => resolve(value), mime, mime === "image/jpeg" ? 0.92 : undefined);
  });
  return blob;
}

export function safeFilename(value: string, fallback: string): string {
  const base = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_ ]+/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase();
  return base || fallback;
}
