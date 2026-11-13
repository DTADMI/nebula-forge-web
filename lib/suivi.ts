/**
 * Etat de la page /suivi.
 *
 * POURQUOI CE MODULE EXISTE (2026-11-13)
 * La page de suivi affiche des etats dates (lois, seuils, projets de loi). Un etat qui
 * vieillit sans que personne ne le voie est exactement le defaut que cette page existe
 * pour eviter : un lecteur y revient entre deux scrutins et y lit une information
 * perimee presentee comme actuelle.
 *
 * La date vit donc dans un module lisible par le test `tests/unit/suivi-freshness.test.ts`,
 * qui echoue au-dela de 90 jours. C'est une alerte d'expiration, pas une panne : le
 * remede est de reverifier les six dossiers, puis de mettre la date a jour.
 *
 * Elle ne peut pas vivre dans `app/suivi/page.tsx` : Next.js valide les exports d'une
 * page et refuse un export inconnu.
 */
export const SUIVI_UPDATED = "2026-11-13";
