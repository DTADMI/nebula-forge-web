/**
 * Portail des backends d'acceleration : drapeau, capacite, conformite.
 *
 * POURQUOI UN PORTAIL ET PAS UN DRAPEAU
 * Un drapeau est un interrupteur, pas une securite. Un second moteur (WASM SIMD, WebGPU)
 * n'est pas une optimisation, c'est un risque de DOUBLE VERITE : deux endroits ou un bug
 * de genetique peut vivre, et rien ne dit lequel ment. Ce qui protege, c'est la porte :
 * un backend ne s'active que si ses empreintes egalent celles des cas de conformite.
 *
 * L'ordre des verifications est deliberе : le drapeau d'abord (un drapeau ferme ne doit
 * rien couter), la capacite ensuite (une machine sans WebGPU ne doit pas echouer), la
 * conformite en dernier (le seul critere qui decide si le calcul est le meme).
 */
export type Backend = "js" | "wasm" | "webgpu";

export interface BackendFlags {
  wasm: boolean;
  webgpu: boolean;
}

export interface BackendCapabilities {
  wasmSimd: boolean;
  webgpu: boolean;
}

export interface BackendConformance {
  wasm: boolean | null;
  webgpu: boolean | null;
}

export interface BackendDecision {
  backend: Backend;
  reason: string;
  refusals: Array<{ backend: Backend; reason: string }>;
}

export const DEFAULT_FLAGS: BackendFlags = { wasm: false, webgpu: false };

export function selectBackend(input: {
  requested: Backend;
  flags: BackendFlags;
  capabilities: BackendCapabilities;
  conformance: BackendConformance;
}): BackendDecision {
  const refusals: Array<{ backend: Backend; reason: string }> = [];
  const { requested, flags, capabilities, conformance } = input;

  if (requested === "js") return { backend: "js", reason: "backend de reference demande", refusals };

  if (requested === "wasm") {
    if (!flags.wasm) refusals.push({ backend: "wasm", reason: "drapeau ferme" });
    else if (!capabilities.wasmSimd) refusals.push({ backend: "wasm", reason: "SIMD indisponible sur cette machine" });
    else if (conformance.wasm !== true) refusals.push({ backend: "wasm", reason: "conformite non prouvee" });
    else return { backend: "wasm", reason: "drapeau ouvert, capacite presente, empreintes identiques", refusals };
  }

  if (requested === "webgpu") {
    if (!flags.webgpu) refusals.push({ backend: "webgpu", reason: "drapeau ferme" });
    else if (!capabilities.webgpu) refusals.push({ backend: "webgpu", reason: "WebGPU indisponible sur cette machine" });
    else if (conformance.webgpu !== true) refusals.push({ backend: "webgpu", reason: "conformite non prouvee" });
    else return { backend: "webgpu", reason: "drapeau ouvert, capacite presente, empreintes identiques", refusals };
  }

  return { backend: "js", reason: "repli sur le backend de reference", refusals };
}
