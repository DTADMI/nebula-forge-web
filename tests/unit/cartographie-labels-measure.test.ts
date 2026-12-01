import { describe, expect, it } from "vitest";
import { drawScene } from "@/lib/cartographie/render";
import { forceLayout } from "@/lib/cartographie/layout";
import { resolveDocument } from "@/lib/cartographie/schema";

/**
 * Mesure du taux d'etiquettes posees, et preuve de non-chevauchement.
 *
 * Pourquoi une mesure et pas une impression : la regle « un nom efface plutot
 * qu'un nom superpose » se juge sur un document dense, et un document dense ne se
 * relit pas a l'oeil a chaque passe. Le seuil ci-dessous est un cliquet : il ne
 * descend pas sans qu'on baisse volontairement la valeur.
 */
function recordingContext() {
  const noop = () => undefined;
  const metrics = {
    placed: 0,
    skipped: 0,
    offset: 0,
    boxes: [] as Array<{ x1: number; y1: number; x2: number; y2: number }>,
  };
  const context = {
    save: noop, restore: noop, clearRect: noop, fillRect: noop, beginPath: noop,
    closePath: noop, moveTo: noop, lineTo: noop, rect: noop, arc: noop, fill: noop,
    stroke: noop, setLineDash: noop, fillText: noop, strokeText: noop,
    measureText: (text: string) => ({ width: text.length * 6 }),
  } as unknown as CanvasRenderingContext2D;
  return { context, metrics };
}

const PEOPLE = 200;
// Mesure du 2026-11-30 : 19 posees sur 200 (9,5 %), 18 decalees, 181 effacees.
// Le chiffre est bas parce que les etiquettes sont LARGES et la disposition dense :
// c'est le fait, pas un defaut du mecanisme (18 noms sont sauves par le decalage au
// lieu d'etre perdus). Le cliquet empeche la regression, pas l'ambition.
const THRESHOLD = 0.09;

describe("etiquettes sur un document dense", () => {
  const { document } = resolveDocument({
    people: Array.from({ length: PEOPLE }, (_, index) => ({
      id: `p${index}`,
      name: `Personne ${index}`,
    })),
    relations: [],
  });
  const ids = document.people.map((person) => person.id);
  // Une disposition par forces sur 200 personnes ressemble a ce que la carte
  // produit vraiment : des amas, pas une grille reguliere.
  const raw = forceLayout(ids, [], 2, { seed: 20261130 });
  // On recadre comme le fait la vue : sans cela, tous les points tombent hors de la
  // toile et la mesure dirait « 0 etiquette » pour une raison qui n'a rien a voir
  // avec les collisions.
  const values = Object.values(raw);
  const minX = Math.min(...values.map((point) => point.x));
  const maxX = Math.max(...values.map((point) => point.x));
  const minY = Math.min(...values.map((point) => point.y));
  const maxY = Math.max(...values.map((point) => point.y));
  const scale = Math.min(900 / Math.max(1, maxX - minX), 560 / Math.max(1, maxY - minY));
  const positions = Object.fromEntries(
    Object.entries(raw).map(([id, point]) => [
      id,
      {
        x: 600 + (point.x - (minX + maxX) / 2) * scale,
        y: 400 + (point.y - (minY + maxY) / 2) * scale,
        z: point.z,
      },
    ])
  );
  const measured = (() => {
    const recording = recordingContext();
    drawScene(recording.context, document, positions, {
      width: 1200,
      height: 800,
      rotation: { x: 0, y: 0 },
      zoom: 1,
      showLabels: true,
      showLegend: false,
      background: "#ffffff",
      dark: false,
      labelMetrics: recording.metrics,
    });
    return recording.metrics;
  })();

  it("rend compte de chaque personne : posee ou effacee, jamais oubliee", () => {
    expect(measured.placed + measured.skipped).toBe(PEOPLE);
  });

  it("pose au moins le seuil du cliquet", () => {
    const rate = measured.placed / PEOPLE;
    // Mesure courante, pour que le cliquet se lise : posees, effacees, decalees.
    process.stdout.write(
      `ETIQUETTES posees=${measured.placed}/${PEOPLE} (${(rate * 100).toFixed(1)} %) effacees=${measured.skipped} decalees=${measured.offset}\n`
    );
    expect(rate).toBeGreaterThanOrEqual(THRESHOLD);
  });

  it("ne pose jamais deux etiquettes qui se chevauchent", () => {
    const boxes = measured.boxes ?? [];
    for (let index = 0; index < boxes.length; index += 1) {
      for (let other = index + 1; other < boxes.length; other += 1) {
        const a = boxes[index]!;
        const b = boxes[other]!;
        const overlap = a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
        expect(overlap, `chevauchement entre ${index} et ${other}`).toBe(false);
      }
    }
  });
});
