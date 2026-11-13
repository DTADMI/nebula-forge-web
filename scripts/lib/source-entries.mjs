// source-entries.mjs - decouper un pied de sources en ENTREES reelles.
//
// POURQUOI CE MODULE EXISTE (defaut de mesure, 2026-11-13)
//   L'audit de couverture decoupait le pied de sources sur le point median et
//   gardait tout fragment contenant au moins une lettre ou un chiffre :
//   `filter((entry) => /[\p{L}\p{N}]/u.test(entry))`.
//   Or le corpus contient des abreviations ordinales (`1re`, `2e`) et des
//   puces qui, une fois coupees par le separateur, laissent des fragments d'un
//   seul caractere : `e`, `s`, `s exempte`. Ces fragments etaient comptes comme
//   des ENTREES SANS LIEN, ce qui gonflait le denominateur et faisait paraitre
//   la couverture plus basse qu'elle n'est. Le chiffre annoncait donc un retard
//   qui n'existait pas, et les passes de liens couraient apres des entrees
//   fantomes.
//
//   Une entree de source reelle contient un MOT d'au moins trois lettres, ou une
//   annee a quatre chiffres. C'est le critere retenu ici, et il est teste.

/** Separateur utilise par le corpus : un point median ENTOURE D'ESPACES. */
export const ENTRY_SEPARATOR = "\u00b7";

/**
 * Separateur de decoupage : ` · ` (avec espaces).
 *
 * POURQUOI LES ESPACES SONT OBLIGATOIRES (defaut trouve en executant, 2026-11-13)
 *   Le corpus ecrit l'inclusif avec le meme caractere : « residant·e·s »,
 *   « exempte·e·s ». Un decoupage sur le point median nu casse donc ces mots en
 *   fragments (`e`, `s`, `s)`) qui etaient comptes comme des entrees de sources.
 *   Le separateur reel est toujours entoure d'espaces ; l'inclusif, jamais.
 */
const SPLIT_ON = / \u00b7 /u;

/**
 * Vrai si le fragment ressemble a une vraie reference bibliographique.
 * @param {string} fragment
 */
export function looksLikeEntry(fragment) {
  return /[\p{L}]{3,}|\d{4}/u.test(fragment);
}

/**
 * Decoupe un pied de sources en entrees reelles.
 * @param {string} footer texte apres le marqueur `**Sources**`
 * @returns {string[]}
 */
export function parseSourceEntries(footer) {
  return footer
    .replace(/^\s*[:;-]\s*/u, "")
    .split(SPLIT_ON)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0 && looksLikeEntry(entry));
}
