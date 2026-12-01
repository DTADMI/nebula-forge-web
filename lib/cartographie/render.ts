import {
  DEFAULT_LABEL_STYLE,
  type LineStyle,
  type ResolvedDocument,
  type ResolvedPerson,
  type ResolvedRelation,
} from "./schema";
import { nodeRadiusFor, project, type Positions, type Rotation } from "./layout";

/**
 * Rendu canvas d'un document relationnel : noeuds, liens styles, etiquettes, legende.
 *
 * Le dessin ne lit jamais le document brut : il ne recoit qu'un `ResolvedDocument`,
 * donc toutes les valeurs par defaut ont deja ete appliquees une seule fois
 * (schema.ts). C'est ce qui garantit que l'export PNG, la legende et le tableau
 * decrivent le meme objet.
 */

export interface SceneOptions {
  width: number;
  height: number;
  rotation: Rotation;
  zoom: number;
  showLabels: boolean;
  showLegend: boolean;
  /** Fond du canvas. La legende et les etiquettes s'y adossent pour rester lisibles. */
  background: string;
  dark: boolean;
  /** Deplacement du cadrage (glisser-deposer), en pixels ecran. */
  offset?: { x: number; y: number };
  /** Personne survolee : son etiquette est forcee, meme si elle a ete effacee. */
  hoverId?: string | null;
  /** Compteurs remplis par le rendu : etiquettes posees, effacees, decalees. */
  labelMetrics?: {
    placed: number;
    skipped: number;
    offset: number;
    /** Boites posees : permet de verifier mecaniquement l'absence de chevauchement. */
    boxes?: Array<{ x1: number; y1: number; x2: number; y2: number }>;
  };
  /** Personne selectionnee : anneau clair et etiquettes forcees. */
  highlightId?: string | null;
  /** Voisinage mis en evidence (selection ou survol). */
  highlightIds?: string[] | null;
  /** Vrai pour estomper ce qui n'est pas dans `highlightIds`. */
  dimOthers?: boolean;
  /** Diametre de base des noeuds, en pixels avant projection. */
  nodeSize?: number;
  /** Epaisseur de base des traits. */
  edgeThickness?: number;
  /** Etiquettes des liens, independamment de celles des noeuds. */
  showEdgeLabels?: boolean;
}

const DEFAULT_NODE_SIZE = 22;
const DEFAULT_EDGE_THICKNESS = 2;

const FONT_STACK_FALLBACK = DEFAULT_LABEL_STYLE.family;

function fontOf(person: ResolvedPerson): string {
  const style = person.labelStyle;
  return `${style.italic ? "italic " : ""}${style.weight} ${style.size}px ${style.family || FONT_STACK_FALLBACK}`;
}

function labelColorOf(person: ResolvedPerson, dark: boolean): string {
  const declared = person.labelStyle.color;
  if (dark && declared.toLowerCase() === DEFAULT_LABEL_STYLE.color) return "#f8fafc";
  return declared;
}

function dashPattern(style: LineStyle, scale: number): number[] {
  switch (style) {
    case "dashed":
      return [7 * scale, 5 * scale];
    case "dotted":
      return [1.5 * scale, 4 * scale];
    default:
      return [];
  }
}

/**
 * Trace une ligne dans un style donne. `double` et `wavy` ne sont pas des motifs
 * de pointilles : ce sont des traces differents, donc ils ne passent pas par
 * setLineDash (un motif sur deux traits paralleles donnerait un resultat faux).
 */
function strokeStyledLine(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  style: LineStyle,
  color: string,
  width: number
): void {
  const length = Math.hypot(bx - ax, by - ay) || 1;
  const nx = -(by - ay) / length;
  const ny = (bx - ax) / length;

  ctx.strokeStyle = color;
  ctx.lineWidth = width;

  if (style === "double") {
    const offset = Math.max(width, 1.2) + 1.2;
    ctx.setLineDash([]);
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(ax + nx * offset * sign, ay + ny * offset * sign);
      ctx.lineTo(bx + nx * offset * sign, by + ny * offset * sign);
      ctx.stroke();
    }
    return;
  }

  if (style === "wavy") {
    const amplitude = 3.2;
    const period = 14;
    const steps = Math.max(8, Math.round(length / 4));
    ctx.setLineDash([]);
    ctx.beginPath();
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps;
      const wave = Math.sin((t * length) / period * Math.PI * 2) * amplitude;
      const x = ax + (bx - ax) * t + nx * wave;
      const y = ay + (by - ay) * t + ny * wave;
      if (step === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    return;
  }

  ctx.setLineDash(dashPattern(style, 1));
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  color: string,
  radius: number
): void {
  const angle = Math.atan2(by - ay, bx - ax);
  const length = Math.hypot(bx - ax, by - ay) || 1;
  const tipX = bx - (bx - ax) / length * radius;
  const tipY = by - (by - ay) / length * radius;
  const size = 8;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(
    tipX - Math.cos(angle - Math.PI / 7) * size,
    tipY - Math.sin(angle - Math.PI / 7) * size
  );
  ctx.lineTo(
    tipX - Math.cos(angle + Math.PI / 7) * size,
    tipY - Math.sin(angle + Math.PI / 7) * size
  );
  ctx.closePath();
  ctx.fill();
}

function drawShape(
  ctx: CanvasRenderingContext2D,
  person: ResolvedPerson,
  x: number,
  y: number,
  radius: number,
  fill: string,
  ring: string,
  thickness: number
): void {
  ctx.beginPath();
  switch (person.shape) {
    case "square": {
      const side = radius * 1.7;
      ctx.rect(x - side / 2, y - side / 2, side, side);
      break;
    }
    case "diamond": {
      const reach = radius * 1.35;
      ctx.moveTo(x, y - reach);
      ctx.lineTo(x + reach, y);
      ctx.lineTo(x, y + reach);
      ctx.lineTo(x - reach, y);
      ctx.closePath();
      break;
    }
    case "hexagon": {
      const reach = radius * 1.15;
      for (let corner = 0; corner < 6; corner += 1) {
        const angle = (Math.PI / 3) * corner - Math.PI / 6;
        const px = x + Math.cos(angle) * reach;
        const py = y + Math.sin(angle) * reach;
        if (corner === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    default:
      ctx.arc(x, y, radius, 0, Math.PI * 2);
  }
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = ring;
  ctx.lineWidth = thickness;
  ctx.stroke();
}

/** Dessine la legende en bas a gauche et renvoie sa boite, pour les tests. */
export function drawLegend(
  ctx: CanvasRenderingContext2D,
  document: ResolvedDocument,
  options: { height: number; background: string; dark: boolean }
): { x: number; y: number; width: number; height: number } | null {
  const entries = document.legend.entries;
  if (entries.length === 0) return null;

  const padding = 12;
  const rowHeight = 20;
  const sampleWidth = 34;
  ctx.font = "12px " + FONT_STACK_FALLBACK;
  const longest = entries.reduce(
    (widest, entry) => Math.max(widest, ctx.measureText(entry.label).width),
    0
  );
  const title = document.legend.title;
  const titleWidth = title ? ctx.measureText(title).width : 0;
  const width = Math.min(280, Math.max(longest + sampleWidth + padding * 2, titleWidth + padding * 2));
  const height = padding * 2 + (title ? rowHeight : 0) + entries.length * rowHeight;
  const x = 16;
  const y = options.height - height - 16;

  ctx.save();
  ctx.fillStyle = options.dark ? "rgba(15, 23, 42, 0.88)" : "rgba(255, 255, 255, 0.92)";
  ctx.strokeStyle = options.dark ? "rgba(148, 163, 184, 0.45)" : "rgba(100, 116, 139, 0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.fill();
  ctx.stroke();

  const textColor = options.dark ? "#e2e8f0" : "#1f2937";
  ctx.fillStyle = textColor;
  let cursorY = y + padding;
  if (title) {
    ctx.font = "bold 12px " + FONT_STACK_FALLBACK;
    ctx.fillText(title, x + padding, cursorY + 14);
    cursorY += rowHeight;
  }

  ctx.font = "12px " + FONT_STACK_FALLBACK;
  for (const entry of entries) {
    const rowY = cursorY + rowHeight / 2;
    if (entry.scope === "group") {
      drawShape(ctx, { ...GROUP_SWATCH, shape: entry.shape }, x + padding + 10, rowY, 6, entry.color, entry.color, 1);
    } else {
      strokeStyledLine(ctx, x + padding, rowY, x + padding + sampleWidth - 8, rowY, entry.lineStyle, entry.color, 2);
    }
    ctx.fillStyle = textColor;
    ctx.fillText(entry.label, x + padding + sampleWidth + 4, rowY + 4);
    cursorY += rowHeight;
  }

  ctx.restore();
  return { x, y, width, height };
}

const GROUP_SWATCH = {
  id: "__legend",
  name: "",
  color: "#000",
  shape: "circle",
  labelStyle: DEFAULT_LABEL_STYLE,
} satisfies ResolvedPerson;

export function drawScene(
  ctx: CanvasRenderingContext2D,
  document: ResolvedDocument,
  positions: Positions,
  options: SceneOptions
): void {
  const { width, height, rotation, zoom, background, dark } = options;

  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  const projected = new Map<string, { x: number; y: number; scale: number; depth: number }>();
  const offsetX = options.offset?.x ?? 0;
  const offsetY = options.offset?.y ?? 0;
  for (const person of document.people) {
    const position = positions[person.id];
    if (!position) continue;
    const point = project(position, rotation, zoom, width, height);
    projected.set(person.id, { ...point, x: point.x + offsetX, y: point.y + offsetY });
  }

  const byId = new Map(document.people.map((person) => [person.id, person]));
  const nodeSize = options.nodeSize ?? DEFAULT_NODE_SIZE;
  const edgeThickness = options.edgeThickness ?? DEFAULT_EDGE_THICKNESS;
  const showEdgeLabels = options.showEdgeLabels ?? options.showLabels;
  const selectedId = options.highlightId ?? null;
  const hoverId = options.hoverId ?? null;
  const highlight = options.highlightIds ? new Set(options.highlightIds) : null;
  // Une etiquette illisible ne doit pas etre dessinee : sur un document dense et
  // dezoome, les noms se chevauchent et la carte devient un bloc de texte gris.
  // Le seuil depend donc AUSSI du nombre de noeuds : sept personnes doivent garder
  // leurs noms meme ajustees a un ecran de telephone (zoom 0,3), alors que cent
  // personnes doivent les perdre tant qu'on n'a pas zoome.
  const labelsVisible = options.showLabels && (zoom >= 0.7 || document.people.length <= 30);
  // Sous ce zoom, seuls les noms restent : un sous-titre et une etiquette de lien
  // a 32 % se chevauchent et forment un pâté. Ce qui est secondaire s'efface en
  // premier, ce qui est essentiel (le nom) reste.
  const secondaryVisible = zoom >= 0.6;
  const edgeLabelsVisible = showEdgeLabels && secondaryVisible;
  const radiusOf = (scale: number) => nodeRadiusFor(scale, nodeSize);

  // Les liens se dessinent avant les noeuds : un lien qui traverse un cercle
  // donne l'impression que le noeud est devant, ce qui est le comportement voulu.
  for (const relation of document.relations) {
    const from = projected.get(relation.from);
    const to = projected.get(relation.to);
    if (!from || !to) continue;
    const fromPerson = byId.get(relation.from);
    const toPerson = byId.get(relation.to);
    if (!fromPerson || !toPerson) continue;

    const highlighted =
      !highlight || highlight.has(relation.from) || highlight.has(relation.to);
    ctx.globalAlpha = highlighted ? 1 : 0.22;
    const lineWidth = Math.max(1, edgeThickness * ((from.scale + to.scale) / 2)) * relation.weight;

    strokeStyledLine(ctx, from.x, from.y, to.x, to.y, relation.lineStyle, relation.color, lineWidth);

    if (relation.direction === "forward" || relation.direction === "both") {
      drawArrow(ctx, from.x, from.y, to.x, to.y, relation.color, radiusOf(to.scale) + 2);
    }
    if (relation.direction === "both") {
      drawArrow(ctx, to.x, to.y, from.x, from.y, relation.color, radiusOf(from.scale) + 2);
    }

    // Compression : plusieurs liens entre les memes deux personnes sont dessines
    // une fois, avec leur nombre. Sans cela, trois traits se superposent et deux
    // restent invisibles - le lecteur croit a un seul lien.
    if (relation.parallel && relation.parallel > 1) {
      const badgeX = (from.x + to.x) / 2;
      const badgeY = (from.y + to.y) / 2 + 10;
      const text = `x${relation.parallel}`;
      ctx.font = "bold 10px " + FONT_STACK_FALLBACK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const metrics = ctx.measureText(text);
      ctx.fillStyle = relation.color;
      ctx.globalAlpha = highlighted ? 1 : 0.5;
      ctx.fillText(text, badgeX, badgeY);
      ctx.globalAlpha = highlighted ? 1 : 0.22;
      void metrics;
    }

    if (relation.label && edgeLabelsVisible) {
      const labelX = (from.x + to.x) / 2;
      const labelY = (from.y + to.y) / 2 - 6;
      ctx.font = "11px " + FONT_STACK_FALLBACK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const text = relation.label;
      const metrics = ctx.measureText(text);
      ctx.fillStyle = background;
      ctx.globalAlpha = highlighted ? 0.85 : 0.5;
      ctx.fillRect(labelX - metrics.width / 2 - 3, labelY - 8, metrics.width + 6, 16);
      ctx.globalAlpha = highlighted ? 1 : 0.35;
      ctx.fillStyle = relation.color;
      ctx.fillText(text, labelX, labelY);
    }
    ctx.globalAlpha = 1;
  }

  // Boites des etiquettes deja posees : sert a eviter deux noms superposes. Un nom
  // illisible sous un autre nom ne decorera pas la carte, il la rendra fausse (on
  // lit le mauvais nom sur le mauvais noeud).
  const placedLabels: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  const overlapsPlaced = (box: { x1: number; y1: number; x2: number; y2: number }): boolean =>
    placedLabels.some(
      (other) => box.x1 < other.x2 && box.x2 > other.x1 && box.y1 < other.y2 && box.y2 > other.y1
    );

  const ordered = [...document.people]
    .filter((person) => projected.has(person.id))
    .sort((left, right) => (projected.get(right.id)?.depth ?? 0) - (projected.get(left.id)?.depth ?? 0));

  for (const person of ordered) {
    const point = projected.get(person.id);
    if (!point) continue;
    const isDimmed = Boolean(options.dimOthers && highlight && !highlight.has(person.id));
    const isSelected = selectedId === person.id;
    const radius = radiusOf(point.scale);

    ctx.globalAlpha = isDimmed ? 0.3 : 1;
    if (person.id === hoverId && !isSelected) {
      // Survol : un halo discret dit que l'element repond, sans concurrencer
      // l'anneau de selection qui, lui, dit ce qui est choisi.
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius + 4, 0, Math.PI * 2);
      ctx.fillStyle = person.color;
      ctx.globalAlpha = isDimmed ? 0.08 : 0.12;
      ctx.fill();
      ctx.globalAlpha = isDimmed ? 0.3 : 1;
    }
    if (highlight?.has(person.id) || isSelected) {
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius + 7, 0, Math.PI * 2);
      ctx.fillStyle = person.color;
      ctx.globalAlpha = isDimmed ? 0.12 : 0.16;
      ctx.fill();
      ctx.globalAlpha = isDimmed ? 0.3 : 1;
    }

    drawShape(
      ctx,
      person,
      point.x,
      point.y,
      radius,
      person.color,
      isSelected ? "#f8fafc" : dark ? "#0f172a" : "#ffffff",
      isSelected ? 3 : 2
    );

    const wantLabel = labelsVisible || isSelected || person.id === hoverId;
    if (wantLabel) {
      ctx.font = fontOf(person);
      ctx.textBaseline = "top";
      const nameWidth = ctx.measureText(person.name).width;
      const showSubtitle = Boolean(person.subtitle) && (secondaryVisible || isSelected);
      const boxHeight = person.labelStyle.size + (showSubtitle ? person.labelStyle.size + 3 : 1);

      // Quatre ancrages, essayes dans cet ordre : dessous (le defaut), dessus, a
      // droite, a gauche. Le premier qui tient dans la toile sans chevaucher une
      // boite deja posee gagne. Si aucun ne convient, aucun nom n'est dessine : un
      // nom pose sur un autre ferait lire le mauvais nom sur le mauvais noeud, ce
      // qui est pire qu'un nom absent. L'effacement reste donc le dernier recours.
      const candidates: Array<{ x: number; y: number; align: CanvasTextAlign; leader: boolean }> = [
        { x: point.x, y: point.y + radius + 5, align: "center", leader: false },
        { x: point.x, y: point.y - radius - 5 - boxHeight, align: "center", leader: true },
        { x: point.x + radius + 6, y: point.y - boxHeight / 2, align: "left", leader: true },
        { x: point.x - radius - 6, y: point.y - boxHeight / 2, align: "right", leader: true },
      ];

      let anchor: { x: number; y: number; align: CanvasTextAlign; leader: boolean } | null = null;
      let anchorBox: { x1: number; y1: number; x2: number; y2: number } | null = null;
      for (const candidate of candidates) {
        const x1 =
          candidate.align === "center"
            ? candidate.x - nameWidth / 2
            : candidate.align === "left"
              ? candidate.x
              : candidate.x - nameWidth;
        const box = { x1, y1: candidate.y - 1, x2: x1 + nameWidth, y2: candidate.y + boxHeight };
        const insideCanvas = box.x1 >= 2 && box.x2 <= width - 2 && box.y1 >= 0 && box.y2 <= height - 2;
        if (!insideCanvas) continue;
        // La personne selectionnee garde toujours son nom : c'est elle qu'on regarde.
        if (!isSelected && overlapsPlaced(box)) continue;
        anchor = candidate;
        anchorBox = box;
        break;
      }

      if (!anchor || !anchorBox) {
        if (options.labelMetrics) options.labelMetrics.skipped += 1;
      } else {
        placedLabels.push(anchorBox);
        if (options.labelMetrics) {
          options.labelMetrics.placed += 1;
          if (anchor.leader) options.labelMetrics.offset += 1;
          options.labelMetrics.boxes?.push(anchorBox);
        }

        // Trait de rappel : une etiquette decalee qui ne designerait pas son noeud
        // serait attribuee au voisin, donc lue comme un autre nom.
        if (anchor.leader) {
          ctx.beginPath();
          ctx.strokeStyle = person.color;
          ctx.globalAlpha = isDimmed ? 0.2 : 0.45;
          ctx.lineWidth = 1;
          ctx.moveTo(point.x, point.y);
          ctx.lineTo(
            anchor.align === "left" ? anchorBox.x1 : anchor.align === "right" ? anchorBox.x2 : point.x,
            anchor.y + boxHeight / 2
          );
          ctx.stroke();
          ctx.globalAlpha = isDimmed ? 0.3 : 1;
        }

        ctx.textAlign = anchor.align;
        ctx.lineJoin = "round";
        ctx.strokeStyle = background;
        ctx.lineWidth = 3;
        ctx.strokeText(person.name, anchor.x, anchor.y);
        ctx.fillStyle = labelColorOf(person, dark);
        ctx.fillText(person.name, anchor.x, anchor.y);

        if (showSubtitle && person.subtitle) {
          ctx.font = `${Math.max(9, person.labelStyle.size - 2)}px ${person.labelStyle.family}`;
          const subtitleY = anchor.y + person.labelStyle.size + 2;
          ctx.strokeText(person.subtitle, anchor.x, subtitleY);
          ctx.globalAlpha = 0.75;
          ctx.fillText(person.subtitle, anchor.x, subtitleY);
          ctx.globalAlpha = isDimmed ? 0.3 : 1;
        }
      }
    }

    ctx.globalAlpha = 1;
  }

  if (options.showLegend) {
    drawLegend(ctx, document, { height, background, dark });
  }

  if (document.people.length === 0) {
    ctx.font = "14px " + FONT_STACK_FALLBACK;
    ctx.fillStyle = dark ? "#94a3b8" : "#64748b";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("—", width / 2, height / 2);
  }

  ctx.restore();
}

/** Bornes du dessin, pour cadrer automatiquement un import inattendu. */
export function boundsOf(positions: Positions): { minX: number; maxX: number; minY: number; maxY: number } {
  const values = Object.values(positions);
  if (values.length === 0) return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
  return values.reduce(
    (bounds, point) => ({
      minX: Math.min(bounds.minX, point.x),
      maxX: Math.max(bounds.maxX, point.x),
      minY: Math.min(bounds.minY, point.y),
      maxY: Math.max(bounds.maxY, point.y),
    }),
    { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity }
  );
}

export function edgePairs(document: ResolvedDocument): Array<[string, string]> {
  return document.relations.map((relation: ResolvedRelation) => [relation.from, relation.to]);
}
