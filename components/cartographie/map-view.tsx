"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Crosshair, Eye, EyeOff, HelpCircle, Link2, Move, Orbit, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

import { useI18n } from "@/lib/i18n";
import { fitView, project, screenDeltaToWorld, type Positions, type Rotation } from "@/lib/cartographie/layout";
import { ZOOM_MAX, ZOOM_MIN } from "@/lib/cartographie/limits";
import type { MapSettings } from "@/lib/cartographie/settings";
import { drawScene } from "@/lib/cartographie/render";
import type { ResolvedDocument, ResolvedPerson, ResolvedRelation } from "@/lib/cartographie/schema";
import { hitTestPerson, hitTestRelation } from "@/lib/cartographie/view";

/**
 * La toile : dessin, gestes, clavier.
 *
 * POURQUOI TOUT L'ETAT DE GESTE VIT ICI
 * Le zoom, la rotation et le cadrage ne regardent personne d'autre : les remonter
 * dans la page obligerait chaque panneau a les recevoir et a les rendre, et le
 * moindre glissement re-rendrait l'editeur entier. Le parent ne garde que ce qui
 * se partage vraiment : la selection, les filtres, les reglages, le document.
 */

export type { MapSettings } from "@/lib/cartographie/settings";
export { DEFAULT_SETTINGS } from "@/lib/cartographie/settings";

export interface MapViewProps {
  document: ResolvedDocument;
  people: ResolvedPerson[];
  relations: ResolvedRelation[];
  positions: Positions;
  mode: "graph" | "galaxy";
  settings: MapSettings;
  selectedId: string | null;
  selectedRelation: ResolvedRelation | null;
  placement: boolean;
  /** Mode « relier » : le geste sert a creer un lien, pas a deplacer. */
  linking: boolean;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  background: string;
  dark: boolean;
  onSelect: (id: string | null) => void;
  onSelectRelation: (relation: ResolvedRelation | null) => void;
  onPlace: (id: string, position: { x: number; y: number; z: number }) => void;
  onToggleLabels: () => void;
  onToggleLegend: () => void;
  onTogglePlacement: () => void;
  onToggleLinking: () => void;
  /** Cree un lien entre deux personnes. Le parent decide du type et du retour. */
  onConnect: (from: string, to: string) => void;
  onToggleMode: () => void;
  /** Masque la personne selectionnee (raccourci H). */
  onHideSelected: () => void;
  /** Le zoom ne sert qu'a l'affichage du pourcentage : il est signale, pas pilote. */
  onZoomChange?: (zoom: number) => void;
}

const ZOOM_STEP = 1.2;
const MIN_ZOOM = ZOOM_MIN;
const MAX_ZOOM = ZOOM_MAX;
const DRAG_THRESHOLD = 5;

interface DragState {
  kind: "pan" | "rotate" | "node" | "link";
  x: number;
  y: number;
  moved: number;
  nodeId?: string;
  start: { x: number; y: number };
}

export interface MapHandle {
  /** Amene une personne au centre de la toile. */
  center: (id: string) => void;
}

export const MapView = forwardRef<MapHandle, MapViewProps>(function MapView({
  document,
  people,
  relations,
  positions,
  mode,
  settings,
  selectedId,
  selectedRelation,
  placement,
  linking,
  canvasRef,
  searchInputRef,
  background,
  dark,
  onSelect,
  onSelectRelation,
  onPlace,
  onToggleLabels,
  onToggleLegend,
  onTogglePlacement,
  onToggleLinking,
  onConnect,
  onToggleMode,
  onHideSelected,
  onZoomChange,
}: MapViewProps, ref) {
  const { t } = useI18n();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 900, height: 560 });
  // Le zoom est DERIVE tant que personne ne l'a touche : la carte s'ajuste donc a la
  // toile (mobile etroit, grand ecran) sans effet de bord, et le premier geste de
  // zoom reprend la main. Un etat initial fixe laissait, sur 375 px, la moitie du
  // document hors champ.
  const [zoomOverride, setZoomOverride] = useState<number | null>(null);
  const [rotation, setRotation] = useState<Rotation>(() =>
    mode === "galaxy" ? { x: 0.34, y: 0.6 } : { x: 0, y: 0 }
  );
  // Le cadrage est DERIVE du document tant que personne ne l'a deplace : le
  // document arrive donc centre, et le premier glissement reprend la main.
  const [cameraOverride, setCameraOverride] = useState<{ x: number; y: number } | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [orbitMode, setOrbitMode] = useState(mode === "galaxy");
  const [reducedMotion, setReducedMotion] = useState(false);
  const dragRef = useRef<DragState | null>(null);
  /** Personne de depart du lien en cours, en mode « relier ». */
  const [linkSource, setLinkSource] = useState<string | null>(null);
  /** Dernier deplacement au clavier, annonce : un mouvement muet est un mouvement perdu. */
  const [moveNotice, setMoveNotice] = useState<string | null>(null);
  /** Personne sous le pointeur : son nom s'affiche meme s'il a ete efface. */
  const [hoverId, setHoverId] = useState<string | null>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{ distance: number; zoom: number } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const element = wrapperRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSize({
        width: Math.max(280, Math.round(width)),
        height: Math.max(260, Math.round(height)),
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Rotation automatique : jamais sous prefers-reduced-motion, et seulement si la
  // personne l'a demandee. Une animation qui demarre seule capte l'attention.
  useEffect(() => {
    if (!settings.autoRotate || reducedMotion || mode !== "galaxy") return;
    let frame = 0;
    const tick = () => {
      setRotation((previous) => ({ x: previous.x, y: previous.y + 0.0045 }));
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [settings.autoRotate, reducedMotion, mode]);

  // Le cadrage automatique est le meme calcul que celui de l'export : une seule
  // fonction, donc un PNG qui montre exactement ce que l'ecran montre.
  const autoView = useMemo(
    () => fitView(positions, size.width, size.height),
    [positions, size.height, size.width]
  );

  const autoZoom = autoView.zoom;
  const zoom = zoomOverride ?? autoZoom;
  const camera = cameraOverride ?? autoView.offset;
  const setCamera = useCallback(
    (next: { x: number; y: number } | ((previous: { x: number; y: number }) => { x: number; y: number })) => {
      setCameraOverride((previous) => {
        const current = previous ?? autoView.offset;
        return typeof next === "function" ? next(current) : next;
      });
    },
    [autoView.offset]
  );
  const setZoom = useCallback((updater: number | ((previous: number) => number)) => {
    setZoomOverride((previous) => {
      const current = previous ?? autoZoom;
      return typeof updater === "function" ? updater(current) : updater;
    });
  }, [autoZoom]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = typeof window === "undefined" ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(size.width * ratio) || canvas.height !== Math.round(size.height * ratio)) {
      canvas.width = Math.round(size.width * ratio);
      canvas.height = Math.round(size.height * ratio);
      canvas.style.width = `${size.width}px`;
      canvas.style.height = `${size.height}px`;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawScene(ctx, document, positions, {
      width: size.width,
      height: size.height,
      rotation,
      zoom,
      showLabels: settings.showLabels,
      showEdgeLabels: settings.showEdgeLabels,
      showLegend: settings.showLegend,
      background,
      dark,
      offset: camera,
      highlightId: linkSource ?? selectedId,
      hoverId,
      nodeSize: settings.nodeSize,
      edgeThickness: settings.edgeThickness,
      dimOthers: Boolean(selectedId),
    });
  }, [
    canvasRef,
    camera,
    dark,
    background,
    document,
    hoverId,
    linkSource,
    positions,
    rotation,
    selectedId,
    settings,
    size,
    zoom,
  ]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    onZoomChange?.(zoom);
  }, [onZoomChange, zoom]);

  // Le recentrage est une commande, pas un effet : il s'applique quand on le
  // demande (bouton, raccourci, panneau), jamais pendant un rendu.
  const centerOn = useCallback(
    (id: string) => {
      const position = positions[id];
      if (!position) return;
      const point = project(position, rotation, zoom, size.width, size.height);
      setCamera({ x: size.width / 2 - point.x, y: size.height / 2 - point.y });
    },
    [positions, rotation, setCamera, size, zoom]
  );

  useImperativeHandle(ref, () => ({ center: centerOn }), [centerOn]);

  const toCanvasPoint = useCallback(
    (event: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    },
    [canvasRef]
  );

  const hitInput = useCallback(
    (point: { x: number; y: number }) => ({
      people,
      positions,
      rotation,
      zoom,
      width: size.width,
      height: size.height,
      offset: camera,
      point,
      nodeSize: settings.nodeSize,
    }),
    [camera, people, positions, rotation, settings.nodeSize, size, zoom]
  );

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLCanvasElement>) => {
      pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const point = toCanvasPoint(event);
      const nodeId = placement || linking ? hitTestPerson(hitInput(point)) : null;

      const kind: DragState["kind"] = nodeId
        ? linking
          ? "link"
          : "node"
        : mode === "galaxy" && (orbitMode ? !event.shiftKey : event.shiftKey || event.button === 2)
          ? "rotate"
          : "pan";

      dragRef.current = {
        kind,
        x: event.clientX,
        y: event.clientY,
        moved: 0,
        nodeId: nodeId ?? undefined,
        start: point,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [hitInput, linking, mode, orbitMode, placement, toCanvasPoint]
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLCanvasElement>) => {
      if (pointersRef.current.has(event.pointerId)) {
        pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      }

      // Pincement : deux doigts, on garde le rapport de distance comme facteur de zoom.
      if (pointersRef.current.size === 2) {
        const [first, second] = [...pointersRef.current.values()];
        const distance = Math.hypot(second.x - first.x, second.y - first.y);
        if (!pinchRef.current) {
          pinchRef.current = { distance, zoom };
          return;
        }
        const ratio = distance / Math.max(pinchRef.current.distance, 1);
        setZoom((previous) =>
          Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, pinchRef.current ? pinchRef.current.zoom * ratio : previous))
        );
        return;
      }

      const drag = dragRef.current;
      if (!drag) {
        // Hors glissement : le survol se lit au pointeur, pas au clic. Sans cela,
        // un nom efface pour cause de collision serait introuvable.
        setHoverId(hitTestPerson(hitInput(toCanvasPoint(event))));
        return;
      }
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);

      if (drag.kind === "rotate") {
        setRotation((previous) => ({ x: previous.x + dy * 0.008, y: previous.y + dx * 0.008 }));
        return;
      }
      if (drag.kind === "pan") {
        setCamera((previous) => ({ x: previous.x + dx, y: previous.y + dy }));
        return;
      }
      if (drag.kind === "node" && drag.nodeId) {
        const base = positions[drag.nodeId];
        if (!base) return;
        // Le calcul part de la position monde du noeud et corrige son erreur de
        // projection : sans cette correction, le noeud fuit le curseur des que la
        // vue est tournee.
        const world = screenDeltaToWorld(base, dx, dy, rotation, zoom, size.width, size.height);
        onPlace(drag.nodeId, { x: base.x + world.x, y: base.y + world.y, z: base.z + world.z });
      }
    },
    [hitInput, onPlace, toCanvasPoint, positions, rotation, setCamera, setZoom, size.height, size.width, zoom]
  );

  const handlePointerUp = useCallback(
    (event: React.PointerEvent<HTMLCanvasElement>) => {
      pointersRef.current.delete(event.pointerId);
      if (pointersRef.current.size < 2) pinchRef.current = null;

      const drag = dragRef.current;
      dragRef.current = null;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      if (!drag) return;

      if (linking) {
        // Le meme chemin sert au glisser (source posee au pointerdown) et aux deux
        // clics (la source est gardee d'un clic a l'autre). Chaque issue est nommee
        // par le parent : rien ne se cree en silence, et un clic dans le vide annule.
        const source = drag.nodeId ?? linkSource;
        const target = hitTestPerson(hitInput(toCanvasPoint(event)));
        if (source && target && target !== source) {
          onConnect(source, target);
          setLinkSource(null);
        } else if (source && target === source) {
          setLinkSource(source);
        } else if (!source && target) {
          setLinkSource(target);
        } else {
          setLinkSource(null);
        }
        return;
      }

      if (drag.moved > DRAG_THRESHOLD) return; // c'etait un glissement, pas un clic

      const input = hitInput(drag.start);
      const personId = hitTestPerson(input);
      if (personId) {
        onSelect(personId);
        onSelectRelation(null);
        return;
      }
      const relation = hitTestRelation(input, relations);
      if (relation) {
        onSelect(null);
        onSelectRelation(relation);
        return;
      }
      onSelect(null);
      onSelectRelation(null);
    },
    [hitInput, linkSource, linking, onConnect, onSelect, onSelectRelation, relations, toCanvasPoint]
  );

  const handleDoubleClick = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      const personId = hitTestPerson(hitInput(point));
      if (personId) {
        onSelect(personId);
        onSelectRelation(null);
        // Double clic = « montre-moi cette personne » : le detail s'ouvre ET la vue
        // l'amene au centre, comme le promet l'aide. Sans ce recentrage, le clic
        // n'aurait fait que la moitie du geste annonce.
        centerOn(personId);
      }
    },
    [canvasRef, centerOn, hitInput, onSelect, onSelectRelation]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP;
      setZoom((previous) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, previous * factor)));
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [canvasRef, setZoom]);

  const reset = useCallback(() => {
    // Revenir a la vue de depart rend aussi la main a l'ajustement automatique.
    setZoomOverride(null);
    setCameraOverride(null);
    setRotation(mode === "galaxy" ? { x: 0.34, y: 0.6 } : { x: 0, y: 0 });
  }, [mode]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (typing) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      switch (event.key) {
        case "+":
        case "=":
          setZoom((value) => Math.min(MAX_ZOOM, value * ZOOM_STEP));
          return;
        case "-":
          setZoom((value) => Math.max(MIN_ZOOM, value / ZOOM_STEP));
          return;
        case "0":
          reset();
          return;
        case "f":
        case "F":
          searchInputRef.current?.focus();
          return;
        case "v":
        case "V":
          onToggleMode();
          return;
        case "l":
        case "L":
          onToggleLegend();
          return;
        case "g":
        case "G":
          onTogglePlacement();
          setLinkSource(null);
          return;
        case "r":
        case "R":
          onToggleLinking();
          setLinkSource(null);
          return;
        case "ArrowUp":
        case "ArrowDown":
        case "ArrowLeft":
        case "ArrowRight": {
          // Le deplacement au clavier n'existe qu'en mode placement : ailleurs, les
          // fleches font defiler la page, et le leur voler serait une surprise.
          if (!placement || !selectedId) return;
          const origin = positions[selectedId];
          if (!origin) return;
          event.preventDefault();
          const step = event.shiftKey ? 40 : 8;
          const shift: Record<string, [number, number]> = {
            ArrowUp: [0, -step],
            ArrowDown: [0, step],
            ArrowLeft: [-step, 0],
            ArrowRight: [step, 0],
          };
          const [dx, dy] = shift[event.key] ?? [0, 0];
          const next = { x: origin.x + dx, y: origin.y + dy, z: origin.z };
          onPlace(selectedId, next);
          setMoveNotice(
            t("cartographie.movePosition", { x: Math.round(next.x), y: Math.round(next.y) })
          );
          return;
        }
        case "c":
        case "C":
          if (selectedId) centerOn(selectedId);
          return;
        case "h":
        case "H":
          onHideSelected();
          return;
        case "?":
          setHelpOpen((value) => !value);
          return;
        case "Escape":
          setLinkSource(null);
          setHelpOpen(false);
          onSelect(null);
          onSelectRelation(null);
          return;
        default:
          return;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    centerOn,
    onHideSelected,
    onPlace,
    onSelect,
    onToggleLinking,
    placement,
    positions,
    t,
    onSelectRelation,
    onToggleLegend,
    onToggleMode,
    onTogglePlacement,
    reset,
    searchInputRef,
    selectedId,
    setZoom,
  ]);

  const cursor = useMemo(() => {
    if (linking) return "copy";
    if (hoverId && !placement) return "pointer";
    if (placement) return "grab";
    return mode === "galaxy" ? "move" : "crosshair";
  }, [hoverId, linking, mode, placement]);

  const relationCount = relations.length;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1">
        <IconButton label={t("cartographie.zoomIn")} onClick={() => setZoom((value) => Math.min(MAX_ZOOM, value * ZOOM_STEP))}>
          <ZoomIn className="h-4 w-4" aria-hidden="true" />
        </IconButton>
        <IconButton label={t("cartographie.zoomOut")} onClick={() => setZoom((value) => Math.max(MIN_ZOOM, value / ZOOM_STEP))}>
          <ZoomOut className="h-4 w-4" aria-hidden="true" />
        </IconButton>
        <IconButton label={t("cartographie.resetView")} onClick={reset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </IconButton>
        {mode === "galaxy" ? (
          <TextButton
            label={orbitMode ? t("cartographie.panMode") : t("cartographie.orbitMode")}
            pressed={orbitMode}
            onClick={() => setOrbitMode((value) => !value)}
            icon={<Orbit className="h-4 w-4" aria-hidden="true" />}
          />
        ) : null}
        <TextButton
          label={t("cartographie.toggleLabels")}
          pressed={settings.showLabels}
          onClick={onToggleLabels}
          icon={settings.showLabels ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
        />
        <TextButton
          label={t("cartographie.togglePlacement")}
          pressed={placement}
          onClick={() => {
            setLinkSource(null);
            onTogglePlacement();
          }}
          icon={<Move className="h-4 w-4" aria-hidden="true" />}
        />
        <TextButton
          label={t("cartographie.toggleLinking")}
          pressed={linking}
          onClick={() => {
            setLinkSource(null);
            onToggleLinking();
          }}
          icon={<Link2 className="h-4 w-4" aria-hidden="true" />}
        />
        <IconButton label={t("cartographie.helpOpen")} onClick={() => setHelpOpen((value) => !value)}>
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </IconButton>
        <span className="ml-auto hidden items-center gap-1 text-[11px] text-muted-foreground sm:inline-flex">
          {relationCount > 0
            ? t("cartographie.hintLinks", { count: relationCount })
            : mode === "galaxy"
              ? t("cartographie.hintGalaxy")
              : t("cartographie.hintGraph")}
        </span>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {moveNotice}
      </p>

      <div
        ref={wrapperRef}
        className="relative min-h-[260px] w-full flex-1 overflow-hidden rounded-xl border border-border bg-card"
      >
        <canvas
          ref={canvasRef}
          className="block h-full w-full touch-none"
          style={{ cursor }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={handleDoubleClick}
          onContextMenu={(event) => event.preventDefault()}
          role="img"
          aria-label={document.title || t("cartographie.title")}
          aria-describedby="cartographie-canvas-help"
        />
        {people.length === 0 ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
            <p className="max-w-xs text-sm text-muted-foreground">{t("cartographie.emptyCanvas")}</p>
          </div>
        ) : null}
        <p id="cartographie-canvas-help" className="sr-only">
          {t("cartographie.canvasHelp")}
        </p>

        {helpOpen ? (
          <div
            role="dialog"
            aria-label={t("cartographie.helpTitle")}
            className="absolute inset-x-3 bottom-3 max-h-[70%] overflow-auto rounded-lg border border-border bg-background/95 p-3 shadow-lg backdrop-blur sm:inset-x-auto sm:right-3 sm:w-72"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">{t("cartographie.helpTitle")}</p>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                title={t("cartographie.detailsClose")}
                className="rounded px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {t("cartographie.detailsClose")}
              </button>
            </div>
            <dl className="flex flex-col gap-1 text-xs">
              {[
                ["+ / -", t("cartographie.helpZoom")],
                ["0", t("cartographie.helpReset")],
                ["F", t("cartographie.helpSearch")],
                ["V", t("cartographie.helpView")],
                ["L", t("cartographie.helpLegend")],
                ["G", t("cartographie.helpPlacement")],
                ["Echap", t("cartographie.helpEscape")],
              ].map(([key, label]) => (
                <div key={key} className="flex items-baseline gap-2">
                  <dt className="w-12 shrink-0 rounded border border-border bg-muted/50 px-1.5 py-0.5 text-center font-mono text-[10px]">
                    {key}
                  </dt>
                  <dd className="min-w-0 flex-1 text-muted-foreground">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}

        {selectedRelation ? (
          <div className="pointer-events-none absolute left-3 top-3 max-w-[16rem] rounded-md border border-border bg-background/90 px-2 py-1 text-[11px] text-muted-foreground backdrop-blur">
            {t("cartographie.relationSelected", {
              label: selectedRelation.label ?? t("cartographie.noLabel"),
            })}
          </div>
        ) : null}

        {placement ? (
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-center">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/50 bg-amber-500/15 px-2.5 py-1 text-[11px] text-amber-800 dark:text-amber-200">
              <Crosshair className="h-3 w-3" aria-hidden="true" />
              {t("cartographie.placementOn")}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
});

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      {children}
    </button>
  );
}

function TextButton({
  label,
  pressed,
  onClick,
  icon,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      title={label}
      className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
        pressed
          ? "border-primary/60 bg-primary/10 font-medium text-foreground"
          : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
      }`}
    >
      {icon}
      <span className="hidden md:inline">{label}</span>
    </button>
  );
}
