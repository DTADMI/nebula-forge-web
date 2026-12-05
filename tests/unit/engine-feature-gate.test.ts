import { describe, expect, it } from "vitest";
import { createSimulation } from "../../lib/souche/engine/simulation";
import { stepGeneration } from "../../lib/souche/engine/simulation";
import { canonicalFingerprint } from "../../lib/souche/engine/flat";
import { DEFAULT_ENGINE_FEATURES, UnwiredFeatureError, allFeaturesClosed, assertFeaturesWired, resolveEngineFeatures } from "../../lib/souche/engine/feature-gate";
import { PRESETS } from "../../lib/souche/engine/presets";

/**
 * ADR-001, ETAPE 1 : les drapeaux sont fermes, et rien ne change.
 *
 * Le critere est mecanique : une execution sans option et une execution avec la porte (tous
 * drapeaux fermes) doivent produire la MEME empreinte de biologie. Et un drapeau ouvert sans
 * brique branchee doit ECHOUER : un drapeau qui ne fait rien laisserait croire qu'une
 * experience tourne, et la mesure conclurait que la brique ne change rien.
 */
describe("porte des briques du moteur", () => {
  // `createSimulation` ne prend que la configuration : la graine est dedans, ce qui rend
  // l'execution reproductible sans second argument.
  const base = () => createSimulation(PRESETS[0]!.config);

  it("tous les drapeaux sont fermes par defaut", () => {
    expect(allFeaturesClosed(DEFAULT_ENGINE_FEATURES)).toBe(true);
    expect(allFeaturesClosed(resolveEngineFeatures({ energy: true }))).toBe(false);
  });

  it("avec la porte fermee, l'empreinte est identique a une execution sans option", () => {
    let plain = base();
    let gated = base();
    for (let index = 0; index < 5; index += 1) {
      plain = stepGeneration(plain);
      gated = stepGeneration(gated, { features: {} });
    }
    expect(canonicalFingerprint(gated)).toBe(canonicalFingerprint(plain));
    expect(gated.generation).toBe(plain.generation);
  });

  it("les trois briques sont branchees : aucun drapeau ouvert ne leve plus d'erreur", () => {
    expect(() => assertFeaturesWired(resolveEngineFeatures({ energy: true, biomes: true, interactions: true }))).not.toThrow();
    const state = base();
    expect(() => stepGeneration(state, { features: { energy: true, biomes: true, interactions: true } })).not.toThrow();
  });

  it("la porte refuse toujours une brique non branchee : le mecanisme est verifie a vide", () => {
    // On ne peut plus produire ce cas avec les trois drapeaux reels : le test l'injecte, sinon
    // la garde disparaitrait avec son objet, et une quatrieme brique arriverait sans controle.
    const fake = { ...resolveEngineFeatures({}), energy: false, biomes: false, interactions: false } as Record<string, boolean>;
    (fake as Record<string, boolean>).future = true;
    expect(() => assertFeaturesWired(fake as never)).toThrow(UnwiredFeatureError);
  });

  it("l'erreur nomme les drapeaux fautifs, pour qu'on sache quoi brancher", () => {
    try {
      assertFeaturesWired({ future: true, another: true } as never);
      throw new Error("aurait du lever");
    } catch (error) {
      expect(error).toBeInstanceOf(UnwiredFeatureError);
      expect((error as UnwiredFeatureError).features.sort()).toEqual(["another", "future"]);
      expect((error as Error).message).toMatch(/ADR-001/);
    }
  });
});
