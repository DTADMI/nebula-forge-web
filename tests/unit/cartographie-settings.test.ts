import { describe, expect, it } from "vitest";

import { LIMITS } from "../../lib/cartographie/limits";
import { DEFAULT_SETTINGS, SLIDER_BOUNDS } from "../../lib/cartographie/settings";

/**
 * Les bornes des curseurs etaient recopiees en dur dans le composant, en plus du
 * registre : deux sources pour la meme verite. Elles viennent maintenant du registre,
 * et ces tests le prouvent au lieu de le supposer.
 */
describe("reglages et bornes", () => {
  it("chaque borne de curseur vient du registre", () => {
    expect(SLIDER_BOUNDS.nodeSize.min).toBe(LIMITS["nodeSize.min"].value);
    expect(SLIDER_BOUNDS.nodeSize.max).toBe(LIMITS["nodeSize.max"].value);
    expect(SLIDER_BOUNDS.edgeThickness.min).toBe(LIMITS["edgeThickness.min"].value);
    expect(SLIDER_BOUNDS.edgeThickness.max).toBe(LIMITS["edgeThickness.max"].value);
    expect(SLIDER_BOUNDS.spacing.min).toBe(LIMITS["spacing.min"].value);
    expect(SLIDER_BOUNDS.spacing.max).toBe(LIMITS["spacing.max"].value);
    expect(SLIDER_BOUNDS.displayLimit.min).toBe(LIMITS["display.min"].value);
    expect(SLIDER_BOUNDS.displayLimit.max).toBe(LIMITS["display.max"].value);
  });

  it("les valeurs par defaut tiennent dans leurs bornes", () => {
    for (const key of ["nodeSize", "edgeThickness", "spacing", "displayLimit"] as const) {
      expect(DEFAULT_SETTINGS[key], key).toBeGreaterThanOrEqual(SLIDER_BOUNDS[key].min);
      expect(DEFAULT_SETTINGS[key], key).toBeLessThanOrEqual(SLIDER_BOUNDS[key].max);
    }
  });

  it("le plafond d'affichage par defaut est celui du registre", () => {
    expect(DEFAULT_SETTINGS.displayLimit).toBe(LIMITS["display.default"].value);
  });

  it("la rotation automatique est eteinte par defaut (aucune capture d'attention)", () => {
    expect(DEFAULT_SETTINGS.autoRotate).toBe(false);
    expect(DEFAULT_SETTINGS.aggregate).toBe(false);
  });
});
