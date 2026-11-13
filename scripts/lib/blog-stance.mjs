// blog-stance.mjs - mesurer la posture editoriale d'une note, sans se fier au seul lexique.
//
// POURQUOI CE MODULE EXISTE (incident de mesure, 2026-11-12)
//   L'audit de posture (`scripts/audit-blog-stance.mjs`) ne lisait que du
//   vocabulaire : une note correctement documentee etait comptee « sans exemple
//   hors Occident » parce que le mot « Benin » ou « Japon » manquait dans une
//   liste fermee. Trente-neuf notes ont ete reprises, et plusieurs l'ont ete
//   alors que leur contenu etait deja juste : le marqueur mesurait sa propre
//   liste, pas le corpus.
//
//   Le module ajoute donc une voie declarative : une note peut annoncer sa
//   dimension dans son frontmatter, avec la reference qui l'appuie :
//
//     stance:
//       materialiste: "Kousser 1974"
//       horsOccident: "Punjab"
//       historique: "1871"
//
//   La declaration NE SUFFIT PAS : la reference doit apparaitre dans le corps de
//   la note. Une declaration non appuyee est signalee (`declaration-non-appuyee`),
//   et la dimension retombe alors sur le marqueur lexical. C'est la difference
//   entre affirmer une posture et la montrer.
//
//   Le module est PUR (texte entre, resultat sort) pour avoir un test unitaire qui
//   echoue sur des cas synthetiques, pas seulement sur le corpus vivant.

/** Dimensions reconnues dans le frontmatter. */
export const STANCE_KEYS = ["debunk", "materialiste", "antiImperialiste", "horsOccident", "historique"];

/** Longueur minimale d'une reference pour compter comme appui. */
const MIN_REF = 4;

/**
 * Lit le bloc `stance:` du frontmatter.
 * @param {string} text note complete (frontmatter + corps)
 * @returns {Record<string, string>} dimension -> reference declaree
 */
export function parseStanceDeclarations(text) {
  if (!text.startsWith("---")) return {};
  const end = text.indexOf("\n---", 3);
  if (end < 0) return {};
  const frontmatter = text.slice(3, end).split("\n");
  const declarations = {};
  let inside = false;
  let baseIndent = null;

  for (const line of frontmatter) {
    if (/^stance\s*:\s*$/.test(line)) {
      inside = true;
      continue;
    }
    if (!inside) continue;
    const entry = line.match(/^(\s+)([A-Za-zÀ-ÿ]+)\s*:\s*"?([^"\n]*)"?\s*$/);
    if (!entry) {
      // Une ligne non indentee ferme le bloc.
      if (line.trim() !== "" && !/^\s/.test(line)) inside = false;
      continue;
    }
    if (baseIndent === null) baseIndent = entry[1].length;
    if (entry[1].length < baseIndent) {
      inside = false;
      continue;
    }
    declarations[entry[2]] = entry[3].trim();
  }
  return declarations;
}

/** Corps de la note, frontmatter exclu. */
export function bodyOf(text) {
  if (!text.startsWith("---")) return text;
  const end = text.indexOf("\n---", 3);
  return end < 0 ? text : text.slice(end + 4);
}

/**
 * Verifie qu'une reference declaree est bien presente dans le corps.
 * @param {string} body corps de la note
 * @param {string} reference reference declaree
 */
export function isSupported(body, reference) {
  if (!reference || reference.length < MIN_REF) return false;
  return body.toLowerCase().includes(reference.toLowerCase());
}

/**
 * Resultat de posture pour une note.
 * @param {string} text note complete
 * @param {{materialist?: RegExp, antiImp?: RegExp, nonWestern?: RegExp, historical?: RegExp, debunk?: RegExp}} markers
 * @returns {{cover: Record<string, boolean>, unsupported: string[]}}
 */
export function analyseStance(text, markers) {
  const declarations = parseStanceDeclarations(text);
  const body = bodyOf(text);
  const lexical = {
    debunk: markers.debunk ? markers.debunk.test(text) : false,
    materialiste: markers.materialist ? markers.materialist.test(text) : false,
    antiImperialiste: markers.antiImp ? markers.antiImp.test(text) : false,
    horsOccident: markers.nonWestern ? markers.nonWestern.test(text) : false,
    historique: markers.historical ? markers.historical.test(text) : false,
  };

  const cover = { ...lexical };
  const unsupported = [];

  for (const key of STANCE_KEYS) {
    const reference = declarations[key];
    if (reference === undefined) continue;
    if (reference === "") {
      // `dimension:` vide est une declaration explicite d'absence : on la respecte.
      cover[key] = false;
      continue;
    }
    if (isSupported(body, reference)) {
      cover[key] = true;
    } else {
      unsupported.push(key);
    }
  }

  return { cover, unsupported };
}
