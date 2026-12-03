/**
 * Enregistrement d'une execution : la brique `timeline`.
 *
 * POURQUOI BORNE, ET POURQUOI LA DECIMATION EST DITE
 * Une execution de 10 000 generations ne se garde pas image par image : la memoire du
 * navigateur est finie. Un enregistrement non borne ne plante pas, il rame, puis il tue
 * l'onglet, et l'utilisateur croit avoir perdu son travail.
 *
 * La decimation est donc explicite dans l'enregistrement : quand le tampon est plein, on
 * garde une image sur deux, puis une sur quatre, et l'enregistrement DIT son facteur. Un
 * enregistrement qui aurait silencieusement jete des images produirait un rejeu qui ne
 * correspond pas a l'execution, ce qui est pire qu'un rejeu grossier declare.
 */
export type RecordMode = "guided" | "blind";

export interface RecordFrame {
  /** Temps logique de l'execution, en pas de simulation. */
  step: number;
  population: number;
  /** Traits resumés : moyenne et ecart-type par trait, dans l'ordre du genome. */
  traits: Array<{ mean: number; sd: number }>;
}

export interface Intervention {
  step: number;
  kind: string;
  detail?: string;
}

export interface RunRecord {
  version: string;
  seed: number;
  mode: RecordMode;
  frames: RecordFrame[];
  interventions: Intervention[];
  /** Facteur de decimation courant : 1 = toutes les images, 2 = une sur deux, etc. */
  decimation: number;
  /** Nombre d'images effectivement vues, avant decimation. */
  observedFrames: number;
  completed: boolean;
}

export function createRecord(input: { version: string; seed: number; mode: RecordMode }): RunRecord {
  return {
    version: input.version,
    seed: input.seed,
    mode: input.mode,
    frames: [],
    interventions: [],
    decimation: 1,
    observedFrames: 0,
    completed: false,
  };
}

/**
 * Ajoute une image. Quand le tampon est plein, on decime au lieu de refuser : une
 * execution longue garde son debut, sa fin et sa tendance, a resolution declaree.
 */
export function appendFrame(record: RunRecord, frame: RecordFrame, capacity = 600): RunRecord {
  record.observedFrames += 1;
  if (record.frames.length < capacity) {
    record.frames.push(frame);
    return record;
  }
  record.decimation *= 2;
  record.frames = record.frames.filter((_, index) => index % 2 === 0);
  record.frames.push(frame);
  return record;
}

/** Une intervention n'existe que dans une execution guidee, et elle est datee. */
export function appendIntervention(record: RunRecord, intervention: Intervention): { record: RunRecord; accepted: boolean; reason: string } {
  if (record.mode === "blind") {
    return { record, accepted: false, reason: "mode non guide : une intervention n'y a pas de sens, et l'enregistrer la rendrait invisible" };
  }
  record.interventions.push(intervention);
  return { record, accepted: true, reason: "intervention enregistree" };
}

export interface ReplayVerdict {
  replayable: boolean;
  problems: string[];
}

/**
 * Un enregistrement est rejouable si et seulement si on peut le reproduire : version,
 * graine, et au moins une image. Un rejeu sans graine n'est pas un rejeu, c'est une
 * animation.
 */
export function replayability(record: RunRecord, engineVersion: string): ReplayVerdict {
  const problems: string[] = [];
  if (record.frames.length === 0) problems.push("aucune image enregistree");
  if (!Number.isFinite(record.seed)) problems.push("graine absente");
  if (record.version !== engineVersion) problems.push(`enregistrement produit par la version ${record.version}, moteur ${engineVersion} : le comparer serait trompeur`);
  if (record.mode === "blind" && record.interventions.length > 0) problems.push("enregistrement non guide portant des interventions : incoherence");
  return { replayable: problems.length === 0, problems };
}
