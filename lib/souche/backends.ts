/**
 * Moteurs de calcul disponibles, et les conditions pour en utiliser un autre que
 * la reference TypeScript.
 *
 * Pourquoi ce fichier existe avant les implementations : une implementation
 * alternative (WASM SIMD, WebGPU) n'est pas une optimisation locale, c'est un
 * second moteur. Elle n'entre en service que si elle passe la suite de conformite
 * (`lib/souche/conformance`), sinon elle rendrait des resultats differents sans que
 * personne ne le voie. La condition est donc ecrite ici, mecaniquement, avant le
 * code : c'est elle qui evite qu'un « gain de performance » change la science.
 *
 * Etat au 2026-11-30 : seule la reference TypeScript est utilisable. Les deux
 * autres sont DECLAREES, avec leur raison, leur sonde et leur critere d'entree.
 */
export type BackendId = "ts" | "wasm-simd" | "webgpu";

export interface BackendStatus {
  id: BackendId;
  label: string;
  /** Le code de ce moteur existe dans le depot. */
  implemented: boolean;
  /** La suite de conformite est passee pour cette implementation. */
  conformant: boolean;
  /** Raison lisible de l'indisponibilite, jamais vide quand elle n'est pas utilisable. */
  reason: string | null;
}

/** Sondes de capacite : ce que l'environnement sait faire, sans supposer. */
export interface Capabilities {
  webgpu: boolean;
  wasmSimd: boolean;
}

export const BACKENDS: BackendStatus[] = [
  {
    id: "ts",
    label: "TypeScript (reference)",
    implemented: true,
    conformant: true,
    reason: null,
  },
  {
    id: "wasm-simd",
    label: "WASM SIMD",
    implemented: false,
    conformant: false,
    reason:
      "implementation non ecrite ; critere d'entree : memes empreintes que la reference sur la suite de conformite, et un pas mesure au-dela de 16 ms avant de la justifier",
  },
  {
    id: "webgpu",
    label: "WebGPU",
    implemented: false,
    conformant: false,
    reason:
      "implementation non ecrite ; le modele est un graphe de passes (genomes aplatis) et le determinisme doit etre prouve avant toute mise en service",
  },
];

/**
 * Un moteur n'est utilisable que si le code existe ET s'il passe la conformite.
 * L'ordre des conditions compte : « non implemente » se dit avant « non conforme »,
 * parce que c'est l'information utile a la lecture.
 */
export function isUsable(backend: BackendStatus): boolean {
  return backend.implemented && backend.conformant;
}

/** Combien de moteurs sont reellement disponibles : zero ou un, jamais deux en service. */
export function usableBackends(backends: BackendStatus[] = BACKENDS): BackendStatus[] {
  return backends.filter((backend) => canSelect(backend));
}

/** Un moteur est selectionnable si son code existe et si sa conformite est passee. */
export function canSelect(status: BackendStatus): boolean {
  return status.implemented && status.conformant;
}

/**
 * Choisit le moteur : la reference par defaut, et jamais un autre sans conformite.
 * Rend aussi la raison, pour que l'interface puisse la dire au lieu de la taire.
 */
export function selectBackend(
  requested: BackendId = "ts",
  backends: BackendStatus[] = BACKENDS,
): { backend: BackendId; label: string; reason: string | null } {
  const wanted = backends.find((backend) => backend.id === requested);
  if (wanted && wanted.implemented && wanted.conformant) {
    return { backend: wanted.id, label: wanted.label, reason: null };
  }
  const fallback = backends.find((backend) => backend.implemented && backend.conformant);
  return {
    backend: fallback?.id ?? "ts",
    label: fallback?.label ?? "TypeScript (reference)",
    reason: wanted?.reason ?? "moteur inconnu, reference utilisee",
  };
}
