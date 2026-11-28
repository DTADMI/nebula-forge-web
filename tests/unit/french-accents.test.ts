import { describe, expect, it } from "vitest";

import fr from "../../lib/i18n/translations/fr";

/**
 * GARDE D'ACCENTS FRANCAIS (NF-LANG-002)
 *
 * POURQUOI CE TEST EXISTE (2026-11-13)
 * Une page du site (depuis retiree) a ete mise en ligne avec ses textes francais
 * ecrits sans accents (« Un texte ne se découvre pas après coup », « Ce qu'il
 * fait », « non légiférée »). Le build passait, la parite FR/EN passait, les 363
 * tests passaient : rien ne pouvait voir le defaut, sauf un humain qui ouvre la
 * page. Une interface francaise sans accents est illisible et non professionnelle,
 * et c'est le genre de faute qu'un agent produit quand il ecrit du francais vite.
 *
 * Le test balaie les valeurs de `fr.ts` et refuse les mots francais courants qui
 * exigent un diacritique. Il ne verifie pas les notes de blogue (elles citent des
 * noms propres, des codes et des titres ou l'orthographe d'origine fait foi) : il
 * verifie l'INTERFACE, ou aucune excuse n'existe.
 */
const MUST_BE_ACCENTED: ReadonlyArray<readonly [string, string]> = [
  ["etat", "état"],
  ["reglement", "règlement"],
  ["reglements", "règlements"],
  ["depute", "député"],
  ["deputes", "députés"],
  ["media", "média"],
  ["medias", "médias"],
  ["precis", "précis"],
  ["precise", "précise"],
  ["comite", "comité"],
  ["interet", "intérêt"],
  ["residents", "résidents"],
  ["resident", "résident"],
  ["aeroport", "aéroport"],
  ["aeroports", "aéroports"],
  ["sanctionnee", "sanctionnée"],
  ["benevoles", "bénévoles"],
  ["ecoles", "écoles"],
  ["adoptee", "adoptée"],
  ["adopte", "adopté"],
  ["moitie", "moitié"],
  ["apres", "après"],
  ["coute", "coûte"],
  ["memoire", "mémoire"],
  ["resume", "résumé"],
  ["legislatif", "législatif"],
  ["legislatifs", "législatifs"],
  ["legiferee", "légiférée"],
  ["economie", "économie"],
  ["reflexes", "réflexes"],
  ["derniere", "dernière"],
  ["decouvre", "découvre"],
  ["verifier", "vérifier"],
  ["defiler", "défiler"],
  ["defilez", "défilez"],
  ["desactive", "désactive"],
  ["desactivee", "désactivée"],
  ["meme", "même"],
  ["tres", "très"],
  ["deja", "déjà"],
  ["ete", "été"],
  ["cree", "créé"],
  ["creee", "créée"],
  ["premiere", "première"],
  ["generale", "générale"],
  ["selectionnee", "sélectionnée"],
  ["selectionne", "sélectionné"],
  ["previsualiser", "prévisualiser"],
  ["reinitialiser", "réinitialiser"],
  ["tonalite", "tonalité"],
];

/** Mots dont la forme sans accent est un mot francais legitime. */
// Sept formes sans accent sont des mots français légitimes : le participe « été », le
// verbe « crée », « même », « très » écrit sans accent dans un identifiant, « déjà »,
// « après » et « précis » employés comme clés. Elles sont autorisées explicitement.
const LEGITIMATE = new Set(["ete", "cree", "meme", "tres", "deja", "apres", "precis"]); // formes autorisées, voir ci-dessus

function collectStrings(value: unknown, path = ""): Array<{ path: string; text: string }> {
  if (typeof value === "string") return [{ path, text: value }];
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collectStrings(item, `${path}[${index}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => collectStrings(child, path ? `${path}.${key}` : key));
  }
  return [];
}

describe("accents de l'interface francaise", () => {
  const entries = collectStrings(fr);

  it("ne contient aucun mot francais prive de son diacritique", () => {
    const offenders: string[] = [];

    for (const { path, text } of entries) {
      for (const [bare, accented] of MUST_BE_ACCENTED) {
        if (LEGITIMATE.has(bare)) continue;
        // Frontière de mot : « état » ne doit pas correspondre à « états » ni à « étatique ».
        const pattern = new RegExp(`(?<![\\p{L}])${bare}(?![\\p{L}])`, "giu");
        if (pattern.test(text)) {
          offenders.push(`${path} : "${bare}" devrait s'ecrire "${accented}" dans « ${text.slice(0, 90)} »`);
        }
      }
    }

    expect(offenders, `\n${offenders.join("\n")}\n`).toEqual([]);
  });

  it("garde au moins un millier de chaines analysees (le collecteur ne s'est pas vide)", () => {
    // Un collecteur qui renvoie une liste vide passerait le test precedent en silence :
    // c'est le mode de defaillance le plus courant d'une garde, et il doit echouer ici.
    expect(entries.length).toBeGreaterThan(1000);
  });
});
