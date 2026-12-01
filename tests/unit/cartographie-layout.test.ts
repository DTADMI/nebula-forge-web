import { describe, expect, it } from "vitest";

import {
  fitView,
  forceLayout,
  project,
  screenDeltaToWorld,
  treeLayout,
  unprojectDelta,
} from "../../lib/cartographie/layout";
import { drawScene } from "../../lib/cartographie/render";
import { resolveDocument, type ResolvedPerson } from "../../lib/cartographie/schema";

/**
 * La mise en page doit etre DETERMINISTE : l'export PNG n'a de valeur que si deux
 * rendus du meme document donnent la meme image. Et l'arbre doit placer un enfant
 * sous son parent, sinon il ne montre pas une hierarchie.
 */
const IDS = ["a", "b", "c", "d"];
const EDGES: Array<[string, string]> = [
  ["a", "b"],
  ["b", "c"],
];

describe("mise en page par forces", () => {
  it("donne le meme resultat a chaque appel", () => {
    const first = forceLayout(IDS, EDGES, 2, { seed: 42 });
    const second = forceLayout(IDS, EDGES, 2, { seed: 42 });

    expect(second).toEqual(first);
  });

  it("donne un resultat different avec une autre graine", () => {
    const first = forceLayout(IDS, EDGES, 2, { seed: 1 });
    const second = forceLayout(IDS, EDGES, 2, { seed: 2 });

    expect(second).not.toEqual(first);
  });

  it("reste dans un volume fini et distinct", () => {
    const positions = forceLayout(IDS, EDGES, 3, { seed: 3 });
    const points = Object.values(positions);

    for (const point of points) {
      expect(Number.isFinite(point.x)).toBe(true);
      expect(Number.isFinite(point.y)).toBe(true);
      expect(Number.isFinite(point.z)).toBe(true);
      expect(Math.hypot(point.x, point.y, point.z)).toBeLessThan(5000);
    }
    const distinct = new Set(points.map((point) => `${point.x.toFixed(2)}:${point.y.toFixed(2)}`));
    expect(distinct.size).toBe(points.length);
  });

  it("gere un document d'une seule personne sans produire NaN", () => {
    const positions = forceLayout(["seul"], [], 2);

    expect(positions.seul).toEqual({ x: 0, y: 0, z: 0 });
  });

  it("rend un objet vide pour un document vide", () => {
    expect(forceLayout([], [], 2)).toEqual({});
  });
});

describe("mise en page en arbre", () => {
  const positions = treeLayout(IDS, EDGES, "a");

  it("place la racine en premier et descend les niveaux", () => {
    expect(positions.a.y).toBe(0);
    expect(positions.b.y).toBeGreaterThan(positions.a.y);
    expect(positions.c.y).toBeGreaterThan(positions.b.y);
  });

  it("garde les personnes isolees dans la derniere rangee", () => {
    expect(positions.d).toBeDefined();
    expect(positions.d.y).toBeGreaterThan(positions.c.y);
  });

  it("traite un lien ecrit a l'envers comme un lien", () => {
    const reversed = treeLayout(["a", "b"], [["b", "a"]], "a");

    expect(reversed.b.y).toBeGreaterThan(reversed.a.y);
  });
});

describe("projection 3D", () => {
  it("projette l'origine au centre de la toile", () => {
    const point = project({ x: 0, y: 0, z: 0 }, { x: 0.3, y: 0.4 }, 1, 800, 600);

    expect(point.x).toBeCloseTo(400, 5);
    expect(point.y).toBeCloseTo(300, 5);
  });

  it("double la distance au centre quand le zoom double", () => {
    const base = project({ x: 100, y: 0, z: 0 }, { x: 0, y: 0 }, 1, 800, 600);
    const zoomed = project({ x: 100, y: 0, z: 0 }, { x: 0, y: 0 }, 2, 800, 600);

    expect(zoomed.x - 400).toBeCloseTo((base.x - 400) * 2, 5);
  });

  it("rapproche un point eloigne en profondeur", () => {
    const near = project({ x: 0, y: 0, z: 0 }, { x: 0, y: 0 }, 1, 800, 600);
    const far = project({ x: 0, y: 0, z: 600 }, { x: 0, y: 0 }, 1, 800, 600);

    expect(far.scale).toBeLessThan(near.scale);
  });
});

describe("inverse de la projection (placement manuel)", () => {
  it("retrouve le deplacement monde a rotation nulle", () => {
    const rotation = { x: 0, y: 0 };
    const zoom = 1.4;
    const start = { x: -40, y: 25, z: 0 };
    const moved = { x: start.x + 30, y: start.y - 18, z: 0 };
    const from = project(start, rotation, zoom, 800, 600);
    const to = project(moved, rotation, zoom, 800, 600);
    // A profondeur constante, l'echelle est la meme aux deux points.
    const delta = unprojectDelta(to.x - from.x, to.y - from.y, rotation, zoom, from.scale);

    expect(delta.x).toBeCloseTo(30, 5);
    expect(delta.y).toBeCloseTo(-18, 5);
    expect(delta.z).toBeCloseTo(0, 5);
  });

  it("retrouve le deplacement monde meme quand la vue est tournee", () => {
    const rotation = { x: 0.4, y: 0.7 };
    const zoom = 1.1;
    const start = { x: 60, y: -30, z: 20 };
    const from = project(start, rotation, zoom, 800, 600);
    const dx = 42;
    const dy = -17;

    const delta = screenDeltaToWorld(start, dx, dy, rotation, zoom, 800, 600);
    const moved = project(
      { x: start.x + delta.x, y: start.y + delta.y, z: start.z + delta.z },
      rotation,
      zoom,
      800,
      600
    );

    // Le noeud doit atterrir sous le curseur, pas « quelque part vers la ».
    expect(moved.x - from.x).toBeCloseTo(dx, 1);
    expect(moved.y - from.y).toBeCloseTo(dy, 1);
  });
});

describe("cadrage complet (zoom et recentrage)", () => {
  // Document volontairement decale de l'origine : c'est exactement le cas qu'un
  // ajustement d'etendue sans recentrage laisse deborder d'un cote.
  const positions = {
    a: { x: 200, y: 100, z: 0 },
    b: { x: 1400, y: 900, z: 0 },
  };

  it("amene le centre du document au centre de la toile", () => {
    const view = fitView(positions, 2000, 1250);
    // `project` place deja le monde au centre de la toile : il reste donc a verifier
    // que le decalage annule exactement la position du centre du document.
    const centerX = ((200 + 1400) / 2) * view.zoom + view.offset.x;
    const centerY = ((100 + 900) / 2) * view.zoom + view.offset.y;

    expect(centerX).toBeCloseTo(0, 5);
    expect(centerY).toBeCloseTo(0, 5);
  });

  it("garde tous les noeuds dans l'image exportee, marge comprise", () => {
    const view = fitView(positions, 2000, 1250);

    for (const point of Object.values(positions)) {
      const projected = project(point, { x: 0, y: 0 }, view.zoom, 2000, 1250);
      const x = projected.x + view.offset.x;
      const y = projected.y + view.offset.y;
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(2000);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(1250);
    }
  });

  it("ne depasse jamais un zoom de 2, meme pour deux personnes", () => {
    const view = fitView({ a: { x: 0, y: 0, z: 0 }, b: { x: 10, y: 10, z: 0 } }, 2000, 1250);

    expect(view.zoom).toBeLessThanOrEqual(2);
  });
});

/**
 * Toile enregistreuse : jsdom n'implemente pas CanvasRenderingContext2D. Plutot
 * que d'ajouter une dependance de canvas natif, on verifie ce qui compte ici :
 * que le rendu ECRIT les etiquettes des personnes et la legende, et qu'il
 * n'ecrit rien quand on lui demande de se taire.
 */
function createRecordingContext() {
  const texts: string[] = [];
  const calls: string[] = [];
  const record =
    (name: string) =>
    (...args: unknown[]) => {
      calls.push(name);
      if (name === "fillText" || name === "strokeText") texts.push(String(args[0]));
    };

  const context = {
    canvas: { width: 800, height: 600 } as HTMLCanvasElement,
    fillStyle: "#000",
    strokeStyle: "#000",
    lineWidth: 1,
    font: "12px sans-serif",
    textAlign: "start",
    textBaseline: "alphabetic",
    lineJoin: "miter",
    globalAlpha: 1,
    save: record("save"),
    restore: record("restore"),
    clearRect: record("clearRect"),
    fillRect: record("fillRect"),
    beginPath: record("beginPath"),
    closePath: record("closePath"),
    moveTo: record("moveTo"),
    lineTo: record("lineTo"),
    rect: record("rect"),
    arc: record("arc"),
    fill: record("fill"),
    stroke: record("stroke"),
    setLineDash: record("setLineDash"),
    fillText: record("fillText"),
    strokeText: record("strokeText"),
    measureText: (text: string) => ({ width: text.length * 6 }),
  };

  const metrics = { placed: 0, skipped: 0, offset: 0 };

  return { context: context as unknown as CanvasRenderingContext2D, texts, calls, metrics };
}

describe("rendu canvas", () => {
  const { document } = resolveDocument({
    title: "Rendu",
    legend: {
      title: "Legende",
      entries: [{ id: "filiation", label: "Filiation", color: "#c2410c", scope: "relation" }],
    },
    people: [
      { id: "a", name: "Ada" },
      { id: "b", name: "Bruno" },
    ],
    relations: [{ from: "a", to: "b", label: "mere de", kind: "filiation" }],
  });
  const positions = treeLayout(
    document.people.map((person) => person.id),
    document.relations.map((relation) => [relation.from, relation.to] as [string, string]),
    "a"
  );

  it("ecrit le nom de chaque personne et la legende", () => {
    const { context, texts } = createRecordingContext();

    drawScene(context, document, positions, {
      width: 800,
      height: 600,
      rotation: { x: 0, y: 0 },
      zoom: 1,
      showLabels: true,
      showLegend: true,
      background: "#ffffff",
      dark: false,
    });

    expect(texts).toContain("Ada");
    expect(texts).toContain("Bruno");
    expect(texts).toContain("Legende");
    expect(texts).toContain("Filiation");
  });

  it("n'ecrit ni etiquettes ni legende quand les deux bascules sont fermees", () => {
    const { context, texts } = createRecordingContext();

    drawScene(context, document, positions, {
      width: 800,
      height: 600,
      rotation: { x: 0, y: 0 },
      zoom: 1,
      showLabels: false,
      showLegend: false,
      background: "#ffffff",
      dark: false,
    });

    expect(texts).not.toContain("Ada");
    expect(texts).not.toContain("Legende");
  });

  it("decale un nom en collision au lieu de l'effacer, et garde celui de la selection", () => {
    const stubbed: ResolvedPerson[] = [
      { ...document.people[0], id: "a", name: "Ada" },
      { ...document.people[1], id: "b", name: "Bruno" },
    ];
    const samePlace = { a: { x: 0, y: 0, z: 0 }, b: { x: 0, y: 0, z: 0 } };
    const single = resolveDocument({ people: stubbed }).document;

    const first = createRecordingContext();
    drawScene(first.context, single, samePlace, {
      width: 800,
      height: 600,
      rotation: { x: 0, y: 0 },
      zoom: 1,
      showLabels: true,
      showLegend: false,
      background: "#ffffff",
      dark: false,
      labelMetrics: first.metrics,
    });
    // Deux personnes au meme endroit : le second nom est DECALE (avec un trait de
    // rappel) au lieu d'etre efface. L'effacement reste le dernier recours, quand
    // les quatre ancrages sont pris.
    expect(first.texts).toContain("Ada");
    expect(first.texts).toContain("Bruno");
    expect(first.metrics.placed).toBe(2);
    expect(first.metrics.skipped).toBe(0);
    expect(first.metrics.offset).toBeGreaterThanOrEqual(1);

    const second = createRecordingContext();
    drawScene(second.context, single, samePlace, {
      width: 800,
      height: 600,
      rotation: { x: 0, y: 0 },
      zoom: 1,
      showLabels: true,
      showLegend: false,
      background: "#ffffff",
      dark: false,
      highlightId: "b",
    });
    expect(second.texts).toContain("Bruno");
  });

  it("efface un nom quand les quatre ancrages sont deja pris", () => {
    // Six personnes au meme point : quatre ancrages disponibles, donc deux noms
    // doivent rester absents. C'est la preuve que le dernier recours existe encore.
    const crowd = resolveDocument({
      people: Array.from({ length: 6 }, (_, index) => ({ id: `p${index}`, name: `Nom${index}` })),
    }).document;
    const samePlace = Object.fromEntries(crowd.people.map((person) => [person.id, { x: 0, y: 0, z: 0 }]));
    const recording = createRecordingContext();
    drawScene(recording.context, crowd, samePlace, {
      width: 800,
      height: 600,
      rotation: { x: 0, y: 0 },
      zoom: 1,
      showLabels: true,
      showLegend: false,
      background: "#ffffff",
      dark: false,
      labelMetrics: recording.metrics,
    });
    expect(recording.metrics.placed + recording.metrics.skipped).toBe(6);
    expect(recording.metrics.skipped).toBeGreaterThan(0);
  });

  it("trace au moins un trait pour le lien declare", () => {
    const { context, calls } = createRecordingContext();

    drawScene(context, document, positions, {
      width: 800,
      height: 600,
      rotation: { x: 0, y: 0 },
      zoom: 1,
      showLabels: true,
      showLegend: true,
      background: "#ffffff",
      dark: false,
    });

    expect(calls.filter((call) => call === "stroke").length).toBeGreaterThan(0);
  });
});
