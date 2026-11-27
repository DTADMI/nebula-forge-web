import { describe, expect, it } from "vitest";

import { SUIVI_UPDATED } from "../../lib/suivi";

/**
 * La page /suivi affiche des états datés (lois, seuils, projets de loi). Un état daté
 * qui vieillit sans que personne ne le voie est exactement le défaut que cette page
 * existe pour eviter : un lecteur y revient entre deux scrutins et y lit une
 * information perimee presentee comme actuelle.
 *
 * Ce test est une ALERTE D'EXPIRATION, pas une verification de code : il echoue quand
 * la date depasse 90 jours, et le remede n'est pas de changer la date seule mais de
 * reverifier les six dossiers puis de la mettre a jour. C'est le meme principe qu'un
 * certificat : l'echec n'est pas une panne, c'est une tache.
 */
const MAX_AGE_DAYS = 90;

describe("fraicheur de la page /suivi", () => {
  const updated = new Date(`${SUIVI_UPDATED}T00:00:00Z`);

  it("porte une date ISO valide", () => {
    expect(SUIVI_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
    expect(Number.isNaN(updated.getTime())).toBe(false);
  });

  it("n'est pas datee dans le futur", () => {
    // Une date future passerait le controle d'age pour toujours : c'est la triche
    // evidente, et elle doit echouer.
    expect(updated.getTime()).toBeLessThanOrEqual(Date.now() + 24 * 60 * 60 * 1000);
  });

  it(`a moins de ${MAX_AGE_DAYS} jours`, () => {
    const ageDays = Math.floor((Date.now() - updated.getTime()) / (24 * 60 * 60 * 1000));
    expect(
      ageDays,
      `la page /suivi n'a pas ete reverifiee depuis ${ageDays} jours : reverifier les six dossiers, mettre la date a jour dans lib/suivi.ts, puis relancer les tests`,
    ).toBeLessThan(MAX_AGE_DAYS);
  });
});
