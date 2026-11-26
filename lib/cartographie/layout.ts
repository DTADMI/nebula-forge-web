/**
 * Mises en page deterministes, sans bibliotheque externe.
 *
 * POURQUOI PAS UNE LIBRAIRIE DE GRAPHES
 * NFW n'embarque ni d3 ni three.js, et en ajouter un pour dessiner quelques
 * centaines de noeuds ajouterait des centaines de kilooctets au site public. La
 * projection 3D tenue ici est la meme idee que celle de Velvet Galaxy (rotation
 * autour de X puis Y, perspective), mais reecrite en fonctions pures : elle est
 * donc testable sans canvas ni navigateur.
 *
 * Le determinisme est une exigence, pas un confort : deux rendus du meme document
 * doivent produire la meme image, sinon l'export cesse d'etre comparable et un
 * test visuel ne veut plus rien dire.
 */

import { ZOOM_MAX, ZOOM_MIN, layoutIterations } from "./limits";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export type Positions = Record<string, Vec3>;

export interface LayoutOptions {
  seed?: number;
  iterations?: number;
  spread?: number;
}

export interface Rotation {
  x: number;
  y: number;
}

/** PRNG mulberry32 : rapide, reproductible, sans dependance. */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function initialPositions(
  ids: string[],
  dimension: 2 | 3,
  spread: number,
  random: () => number
): Record<string, Vec3> {
  const positions: Record<string, Vec3> = {};
  ids.forEach((id, index) => {
    if (dimension === 3) {
      // Spirale de Fibonacci : repartition quasi uniforme sur la sphere, et
      // surtout identique a chaque rendu pour un meme nombre de noeuds.
      const offset = 2 / Math.max(ids.length, 1);
      const increment = Math.PI * (3 - Math.sqrt(5));
      const y = index * offset - 1 + offset / 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const phi = index * increment;
      positions[id] = {
        x: Math.cos(phi) * radius * spread,
        y: y * spread,
        z: Math.sin(phi) * radius * spread,
      };
      return;
    }
    const angle = (index / Math.max(ids.length, 1)) * Math.PI * 2;
    positions[id] = {
      x: (Math.cos(angle) + (random() - 0.5) * 0.15) * spread,
      y: (Math.sin(angle) + (random() - 0.5) * 0.15) * spread,
      z: 0,
    };
  });
  return positions;
}

/**
 * Force dirigee : repulsion entre tous les noeuds, ressort sur chaque lien,
 * gravite vers le centre, puis refroidissement.
 *
 * Complexite O(n^2) par iteration : pour 500 personnes et 300 iterations, cela
 * reste sous la seconde. Au-dela, il faudrait une grille spatiale ; le document
 * plafonne donc a MAX_PEOPLE dans le schema, ce qui rend la limite explicite
 * plutot que cachee.
 */
export function forceLayout(
  ids: string[],
  edges: Array<[string, string]>,
  dimension: 2 | 3,
  options: LayoutOptions = {}
): Positions {
  const { seed = 1, spread = 420 } = options;
  // Le nombre d'iterations suit un budget, pas une valeur fixe : voir limits.ts.
  const iterations = options.iterations ?? layoutIterations(ids.length);
  const random = createRng(seed);
  const positions = initialPositions(ids, dimension, spread, random);
  const count = ids.length;

  if (count === 0) return {};
  if (count === 1) return { [ids[0]]: { x: 0, y: 0, z: 0 } };

  const index = new Map(ids.map((id, position) => [id, position]));
  const linkIndexes: Array<[number, number]> = [];
  for (const [from, to] of edges) {
    const a = index.get(from);
    const b = index.get(to);
    if (a === undefined || b === undefined || a === b) continue;
    linkIndexes.push([a, b]);
  }

  const ax = new Float64Array(count);
  const ay = new Float64Array(count);
  const az = new Float64Array(count);
  ids.forEach((id, position) => {
    ax[position] = positions[id].x;
    ay[position] = positions[id].y;
    az[position] = positions[id].z;
  });

  const k = Math.sqrt((spread * spread * 4) / count);
  const gravity = 0.015;

  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const dx = new Float64Array(count);
    const dy = new Float64Array(count);
    const dz = new Float64Array(count);

    for (let a = 0; a < count; a += 1) {
      for (let b = a + 1; b < count; b += 1) {
        let vx = ax[a] - ax[b];
        let vy = ay[a] - ay[b];
        let vz = dimension === 3 ? az[a] - az[b] : 0;
        let distance = Math.sqrt(vx * vx + vy * vy + vz * vz);
        if (distance < 0.01) {
          vx = (random() - 0.5) * 0.1;
          vy = (random() - 0.5) * 0.1;
          vz = dimension === 3 ? (random() - 0.5) * 0.1 : 0;
          distance = 0.1;
        }
        const force = (k * k) / distance;
        const fx = (vx / distance) * force;
        const fy = (vy / distance) * force;
        const fz = (vz / distance) * force;
        dx[a] += fx;
        dy[a] += fy;
        dz[a] += fz;
        dx[b] -= fx;
        dy[b] -= fy;
        dz[b] -= fz;
      }
    }

    for (const [a, b] of linkIndexes) {
      const vx = ax[a] - ax[b];
      const vy = ay[a] - ay[b];
      const vz = dimension === 3 ? az[a] - az[b] : 0;
      const distance = Math.max(Math.sqrt(vx * vx + vy * vy + vz * vz), 0.01);
      const force = (distance * distance) / k;
      const fx = (vx / distance) * force;
      const fy = (vy / distance) * force;
      const fz = (vz / distance) * force;
      dx[a] -= fx;
      dy[a] -= fy;
      dz[a] -= fz;
      dx[b] += fx;
      dy[b] += fy;
      dz[b] += fz;
    }

    const temperature = spread * 0.1 * (1 - iteration / iterations);
    for (let a = 0; a < count; a += 1) {
      dx[a] -= ax[a] * gravity;
      dy[a] -= ay[a] * gravity;
      if (dimension === 3) dz[a] -= az[a] * gravity;
      const length = Math.max(Math.sqrt(dx[a] * dx[a] + dy[a] * dy[a] + dz[a] * dz[a]), 0.01);
      const step = Math.min(length, temperature);
      ax[a] += (dx[a] / length) * step * 0.1;
      ay[a] += (dy[a] / length) * step * 0.1;
      az[a] += dimension === 3 ? (dz[a] / length) * step * 0.1 : 0;
    }
  }

  // Normalisation : la simulation produit une etendue qui ne depend presque pas du
  // reglage d'espacement (la repulsion domine et fait gonfler le nuage). Sans cette
  // remise a l'echelle, un document de huit personnes se retrouvait dessine a 36 %
  // sur un ecran de 1280 px, donc illisible. On ramene l'etendue a trois fois
  // l'espacement demande : le reglage redevient ce qu'il annonce.
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let index = 0; index < count; index += 1) {
    minX = Math.min(minX, ax[index]);
    maxX = Math.max(maxX, ax[index]);
    minY = Math.min(minY, ay[index]);
    maxY = Math.max(maxY, ay[index]);
    minZ = Math.min(minZ, az[index]);
    maxZ = Math.max(maxZ, az[index]);
  }
  const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ) || 1;
  const scale = (spread * 3) / span;

  const result: Positions = {};
  ids.forEach((id, position) => {
    result[id] = { x: ax[position] * scale, y: ay[position] * scale, z: az[position] * scale };
  });
  return result;
}

/**
 * Arbre : parcours en largeur depuis la racine, une colonne par niveau.
 * Les liens sont traites comme non diriges, sinon un document ou l'on a ecrit
 * « enfant -> parent » n'afficherait qu'une branche.
 */
export function treeLayout(
  ids: string[],
  edges: Array<[string, string]>,
  root?: string,
  options: { levelHeight?: number; nodeWidth?: number } = {}
): Positions {
  const { levelHeight = 150, nodeWidth = 170 } = options;
  const positions: Positions = {};
  if (ids.length === 0) return positions;

  const neighbours = new Map<string, string[]>();
  for (const id of ids) neighbours.set(id, []);
  for (const [from, to] of edges) {
    if (from === to) continue;
    if (!neighbours.has(from) || !neighbours.has(to)) continue;
    neighbours.get(from)?.push(to);
    neighbours.get(to)?.push(from);
  }

  const start = root && neighbours.has(root) ? root : ids[0];
  const levels: string[][] = [[start]];
  const visited = new Set([start]);
  let frontier = [start];

  while (frontier.length > 0) {
    const next: string[] = [];
    for (const id of frontier) {
      // Tri alphabetique : sans lui, l'ordre depend de l'ordre d'insertion des
      // liens et deux rendus du meme document peuvent differer.
      const children = [...(neighbours.get(id) ?? [])].sort();
      for (const child of children) {
        if (visited.has(child)) continue;
        visited.add(child);
        next.push(child);
      }
    }
    if (next.length > 0) levels.push(next);
    frontier = next;
  }

  // Les noeuds isoles ou les composantes non atteintes restent visibles : ils
  // forment une derniere rangee plutot que de disparaitre silencieusement.
  const orphans = ids.filter((id) => !visited.has(id)).sort();
  if (orphans.length > 0) {
    orphans.forEach((id) => visited.add(id));
    levels.push(orphans);
  }

  levels.forEach((level, depth) => {
    const totalWidth = (level.length - 1) * nodeWidth;
    level.forEach((id, position) => {
      positions[id] = {
        x: position * nodeWidth - totalWidth / 2,
        y: depth * levelHeight,
        z: 0,
      };
    });
  });

  return positions;
}

export interface Projected {
  x: number;
  y: number;
  /** Facteur d'echelle applique, utile pour dimensionner l'etiquette. */
  scale: number;
  /** Profondeur : negatif = proche, positif = loin. Sert au tri et a l'opacite. */
  depth: number;
}

export function project(
  point: Vec3,
  rotation: Rotation,
  zoom: number,
  width: number,
  height: number
): Projected {
  const cosX = Math.cos(rotation.x);
  const sinX = Math.sin(rotation.x);
  const cosY = Math.cos(rotation.y);
  const sinY = Math.sin(rotation.y);

  // Rotation autour de X (tangage), puis de Y (lacet) : c'est l'ordre utilise
  // par Velvet Galaxy, et l'inverser donne une impression de tangage faux.
  const y1 = point.y * cosX - point.z * sinX;
  const z1 = point.y * sinX + point.z * cosX;
  const x2 = point.x * cosY + z1 * sinY;
  const z2 = -point.x * sinY + z1 * cosY;

  const perspective = 1400;
  const scale = perspective / Math.max(perspective + z2, 1);
  return {
    x: width / 2 + x2 * zoom * scale,
    y: height / 2 + y1 * zoom * scale,
    scale,
    depth: z2,
  };
}

/**
 * Inverse approche de `project` pour un DEPLACEMENT : convertit un glissement
 * ecran en deplacement monde, en supposant la profondeur inchangee.
 *
 * POURQUOI APPROCHE, ET POURQUOI C'EST ASSEZ
 * `project` divise par la profondeur (perspective) : un deplacement ecran ne se
 * retraduit donc exactement en monde qu'a profondeur constante. Pour poser un
 * noeud a la main, l'erreur residuelle est invisible et se corrige au geste
 * suivant ; en revanche, une profondeur supposee fausse ferait « fuir » le noeud
 * loin du curseur, ce que ce calcul evite en prenant l'echelle reelle du noeud.
 */
export function unprojectDelta(
  dx: number,
  dy: number,
  rotation: Rotation,
  zoom: number,
  scale = 1
): Vec3 {
  const normalizer = Math.max(zoom * scale, 0.05);
  const screenX = dx / normalizer;
  const screenY = dy / normalizer;
  const cosX = Math.cos(rotation.x);
  const sinX = Math.sin(rotation.x);
  const cosY = Math.cos(rotation.y);
  const sinY = Math.sin(rotation.y);
  const x = screenX * cosY;
  const z1 = screenX * sinY;
  return { x, y: screenY * cosX + z1 * sinX, z: -screenY * sinX + z1 * cosX };
}

/**
 * Traduit un glissement de souris en deplacement monde, a partir de la position
 * monde du noeud. Deux corrections successives suffisent : la premiere estimation
 * (lineaire, profondeur supposee constante) est projetee, l'ecart restant est
 * re-injecte, et l'erreur tombe sous le dixieme de pixel.
 *
 * POURQUOI PAS UNE SEULE ESTIMATION
 * Mesure : avec une vue tournee (0,4 / 0,7), l'estimation lineaire se trompait de
 * 58 % sur un deplacement de 10 unites. Le noeud fuyait le curseur, ce qui rend le
 * placement manuel inutilisable - et « environ » ne suffit pas pour un geste.
 */
export function screenDeltaToWorld(
  start: Vec3,
  dx: number,
  dy: number,
  rotation: Rotation,
  zoom: number,
  width: number,
  height: number
): Vec3 {
  const origin = project(start, rotation, zoom, width, height);
  let delta = unprojectDelta(dx, dy, rotation, zoom, origin.scale);

  for (let iteration = 0; iteration < 2; iteration += 1) {
    const moved = project(
      { x: start.x + delta.x, y: start.y + delta.y, z: start.z + delta.z },
      rotation,
      zoom,
      width,
      height
    );
    const errorX = dx - (moved.x - origin.x);
    const errorY = dy - (moved.y - origin.y);
    const correction = unprojectDelta(errorX, errorY, rotation, zoom, origin.scale);
    delta = { x: delta.x + correction.x, y: delta.y + correction.y, z: delta.z + correction.z };
  }

  return delta;
}

/**
 * Rayon dessine ET vise d'un noeud : la meme fonction sert au rendu et au test de
 * survol. Deux formules differentes produisaient un defaut invisible a l'oeil : on
 * cliquait sur le bord d'un noeud dessine plus gros que sa zone cliquable, et rien
 * ne se passait. Un controle qui ne vise pas ce qu'il dessine est un bouton mort.
 */
export function nodeRadiusFor(scale: number, nodeSize: number): number {
  return Math.max(3.5, (nodeSize / 2) * (0.6 + 0.4 * scale));
}

/**
 * Facteur de zoom qui fait tenir toutes les positions dans la toile.
 *
 * POURQUOI CE N'EST PAS UN DETAIL D'AFFICHAGE
 * Un document de 8 personnes sortait a 36 % sur un ecran de 1280 px (la simulation
 * gonfle son etendue) et un export a zoom 1 coupait la moitie des noeuds. La meme
 * fonction sert donc au cadrage a l'ecran ET a l'image exportee : deux calculs
 * differents produiraient un PNG qui ne montre pas ce qu'on voit.
 */
export interface FittedView {
  zoom: number;
  /** Decalage de cadrage qui amene le CENTRE du document au centre de la toile. */
  offset: { x: number; y: number };
}

/**
 * Cadrage complet : facteur de zoom ET decalage.
 *
 * POURQUOI LES DEUX ENSEMBLE
 * Ajuster l'etendue sans recentrer laisse le document ou il se trouve dans le monde :
 * un arbre, dont les niveaux descendent loin sous l'origine, sortait par le bas, et un
 * export decalé coupait un cote. Les deux valeurs se calculent donc ensemble, sinon
 * l'une corrige ce que l'autre casse.
 */
export function fitView(
  positions: Positions,
  width: number,
  height: number,
  margin = 0.82,
  min: number = ZOOM_MIN,
  max: number = ZOOM_MAX
): FittedView {
  const values = Object.values(positions);
  if (values.length === 0) return { zoom: 1, offset: { x: 0, y: 0 } };

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const point of values) {
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, point.y);
    maxY = Math.max(maxY, point.y);
  }

  const spanX = Math.max(maxX - minX, 120);
  const spanY = Math.max(maxY - minY, 120);
  const fit = Math.min(width / spanX, height / spanY) * margin;
  // On ne depasse pas 2 : au-dela, un document de trois personnes remplirait l'ecran
  // et il faudrait dezoomer pour se reperer.
  const zoom = Math.min(Math.min(max, 2), Math.max(min, fit));

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  return { zoom, offset: { x: -centerX * zoom, y: -centerY * zoom } };
}

/** Facteur seul, quand le cadrage est deja pose (compatibilite et tests). */
export function fitZoom(
  positions: Positions,
  width: number,
  height: number,
  margin = 0.82,
  min: number = ZOOM_MIN,
  max: number = ZOOM_MAX
): number {
  return fitView(positions, width, height, margin, min, max).zoom;
}
