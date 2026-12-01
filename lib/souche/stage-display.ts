import { phenotypeOf, type Individual, type SimulationState } from "@/lib/souche/engine";

/**
 * Ce qu'on decide de dessiner quand la simulation depasse ce que la scene peut
 * montrer. Module pur, sans React ni WebGL : c'est la partie qui decide, donc
 * c'est celle qui se teste.
 */
/**
 * Plafond de blobs dessines en mode « tous ». Au-dela, la scene coute une image
 * par individu sans que l'oeil distingue une personne de plus : la limite de
 * lisibilite precede la limite de calcul.
 */
export const STAGE_BLOB_CAP = 2000;

export type StageDisplayMode = "all" | "sample" | "demes";

export interface StageDisplay {
  mode: StageDisplayMode;
  /** Nombre de blobs vise en mode « echantillon ». */
  cap: number;
  /** Sous-population seule, ou null pour toutes. */
  deme: number | null;
}

export interface StageBlob {
  key: string;
  /** Identifiant selectionnable, ou null pour un blob agrege. */
  id: number | null;
  position: { x: number; y: number; z: number };
  size: number;
  hue: number;
}

export interface StageStats {
  /** Individus de la simulation, sous-population choisie comprise. */
  total: number;
  /** Individus representes par un blob. */
  shown: number;
  /** Blobs dessines. */
  blobs: number;
  aggregated: boolean;
  sampled: boolean;
}

function hash(value: number): number {
  const raw = Math.sin(value * 12.9898) * 43758.5453;
  return raw - Math.floor(raw);
}

export function demeCenter(deme: number, demes: number): { x: number; y: number; z: number } {
  if (demes <= 1) return { x: 0, y: 0, z: 0 };
  const angle = (deme / demes) * Math.PI * 2;
  return {
    x: Math.cos(angle) * 220,
    y: Math.sin(angle) * 220,
    z: (deme % 2 === 0 ? 1 : -1) * 40,
  };
}

export function positionOf(individual: Individual, state: SimulationState) {
  const center = demeCenter(individual.deme, state.config.demes);
  const angle = hash(individual.id) * Math.PI * 2;
  const radius = 18 + hash(individual.id + 7) * 60;
  return {
    x: center.x + Math.cos(angle) * radius,
    y: center.y + Math.sin(angle) * radius,
    z: center.z + (hash(individual.id + 13) - 0.5) * 70,
  };
}

function normalizedPhenotype(individual: Individual, state: SimulationState): number {
  const phenotype = phenotypeOf(individual.genotype, state.config);
  const max = Math.max(0.0001, state.config.loci * 2 * state.config.effectSize);
  return Math.min(1, Math.max(0, phenotype / max));
}

function sizeFor(phenotype: number): number {
  return 2.4 + phenotype * 3.6;
}

function hueFor(phenotype: number): number {
  return 0.52 + phenotype * 0.3;
}

/**
 * Decide CE QU'ON VOIT quand la simulation depasse ce que la scene peut dessiner.
 *
 * Trois reponses, et aucune ne cache la coupe :
 * - `demes` : un blob par sous-population, taille selon l'effectif, teinte selon
 *   le phenotype moyen. C'est le dezoom vers un autre affichage.
 * - `sample` : un sous-echantillon deterministe (pas aleatoire, donc deux rendus
 *   du meme etat donnent la meme image), borne par `cap`.
 * - `all` : tout, borne par `STAGE_BLOB_CAP`.
 *
 * Fonction pure et exportee : c'est elle qui decide ce qu'on voit, donc elle se
 * teste sans WebGL.
 */
export function stageBlobs(
  state: SimulationState,
  display: StageDisplay,
): { blobs: StageBlob[]; stats: StageStats } {
  const pool =
    display.deme === null
      ? state.individuals
      : state.individuals.filter((individual) => individual.deme === display.deme);

  if (display.mode === "demes") {
    const groups = new Map<number, { count: number; phenotype: number }>();
    for (const individual of pool) {
      const entry = groups.get(individual.deme) ?? { count: 0, phenotype: 0 };
      entry.count += 1;
      entry.phenotype += normalizedPhenotype(individual, state);
      groups.set(individual.deme, entry);
    }
    const blobs: StageBlob[] = [...groups.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([deme, entry]) => {
        const mean = entry.phenotype / Math.max(1, entry.count);
        return {
          key: `deme-${deme}`,
          id: null,
          position: demeCenter(deme, state.config.demes),
          size: sizeFor(mean) * (1.2 + Math.log10(Math.max(1, entry.count)) * 1.1),
          hue: hueFor(mean),
        };
      });
    return {
      blobs,
      stats: { total: pool.length, shown: pool.length, blobs: blobs.length, aggregated: true, sampled: false },
    };
  }

  const cap = Math.max(1, Math.min(display.mode === "sample" ? display.cap : STAGE_BLOB_CAP, STAGE_BLOB_CAP));
  const stride = display.mode === "all" && pool.length <= cap ? 1 : Math.ceil(pool.length / cap);
  const chosen = stride === 1 ? pool : pool.filter((_, index) => index % stride === 0);

  const blobs: StageBlob[] = chosen.map((individual) => {
    const phenotype = normalizedPhenotype(individual, state);
    return {
      key: `person-${individual.id}`,
      id: individual.id,
      position: positionOf(individual, state),
      size: sizeFor(phenotype),
      hue: hueFor(phenotype),
    };
  });

  return {
    blobs,
    stats: {
      total: pool.length,
      shown: chosen.length,
      blobs: blobs.length,
      aggregated: false,
      sampled: chosen.length < pool.length,
    },
  };
}

