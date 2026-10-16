# Plan d'acquisition - votes provinciaux (Québec) et municipaux (Montréal)

**Propriétaire** : Nebula Forge Web · **Dernière mise à jour** : 2026-10-16

**Statut** : le volet **provincial est clos** le 2026-10-16. Le collecteur
`scripts/political-data/collect-quebec-votes.mjs` extrait les **2 336 divisions**
des sessions 43-3 a 42-1 (registre officiel) ; resultat :
`docs/technical/political-data-quebec-votes.md` + JSON. Le volet **municipal**
reste un **pointeur** documente (les votes y sont souvent a main levee) :
`docs/technical/political-data-montreal-proces-verbaux.md`.

Ce document suit l'item RAF « tableaux de vote exhaustifs » pour les niveaux
**provincial** et **municipal**. Le **federal est fait** (flux XML sans cle) ;
voir `docs/technical/political-data-federal-votes-45.md`.

## 1. Assemblée nationale du Québec - registre des votes

- **URL du registre** : `https://www.assnat.qc.ca/fr/travaux-parlementaires/registre-des-votes/index.html`
- **Structure** : page **ASP.NET WebForms** (`__VIEWSTATE`, `__EVENTVALIDATION`). La liste des votes **n'est pas dans le HTML initial** : elle est chargée par **postback** quand on choisit une session ou une législature.
- **Sélecteur observé** : `ddlChoixSessionLegislature`, avec des identifiants de session :

| Valeur | Session |
| --- | --- |
| `1621` | 43e législature, 3e session (5 mai 2026 - 27 août 2026) |
| `1617` | 43e législature, 2e session (30 septembre 2025 - 8 avril 2026) |
| `1611` | 43e législature, 1re session (29 novembre 2022 - 10 septembre 2025) |
| `1607` | 42e législature, 2e session (19 octobre 2021 - 28 août 2022) |

- **Modèle d'URL d'un vote individuel** (déduit du gabarit de liens du site) :
  `/fr/travaux-parlementaires/registre-des-votes/{identifiant}/index.html`.
- **Obstacle vérifié** : un `GET` avec `?session=1611` ne renvoie **pas** la liste
  (le HTML reste identique). Il faut soit **POSTer** le formulaire (avec
  `__VIEWSTATE`), soit piloter un **navigateur**.

### Mécanismes vérifiés le 2026-10-06 (collecteur Playwright écrit)

Le script `scripts/political-data/collect-quebec-votes.mjs` encode déjà tout ce qui suit :

1. **User-Agent navigateur** obligatoire et `waitUntil: "domcontentloaded"` : avec `networkidle` et l'UA par défaut, la page ne se charge pas (0 sélecteur).
2. **Bandeau cookies Didomi** (`#didomi-host`) qui **intercepte les clics** : il faut le retirer (`document.querySelector('#didomi-host').remove()`).
3. Le bouton « Rechercher » (`input[value="Rechercher"]`) appelle la fonction JS **`RechercheTravaux()`** ; l'appeler directement contourne l'overlay.
4. Les résultats sont dans la table **`#grilleResultats`** (ASP.NET).
5. **Limite observée** : le filtre de session seul renvoie des **documents** (Journal des débats, feuilleton, dépôts), pas la liste des votes. Il faut préciser le **type de document** (`--type <valeur>` de `ddlChoixTypeDocuments`) ou passer par une autre sous-section. À ajuster en mode `--headed`.

Le mode `--debug` écrit le HTML final dans `/tmp/assnat-debug.html` pour finir d'identifier le bon filtre.

### Mecanisme resolu le 2026-10-16 (le collecteur le fait)

1. Charger `/fr/travaux-parlementaires/registre-des-votes/index.html`, retirer
   `#didomi-host`.
2. Choisir la session dans
   `#ctl00_ColCentre_ContenuColonneGauche_ddlChoixSessionLegislature` puis cliquer
   `input.btnRechercheVotes` (fonction `LancerRecherche`).
3. La liste vient de la page-method
   `POST /Gabarits/RegistreDesVotes.aspx/Rechercher`, corps JSON
   `{motsCles, sessionLegislature, colonneTri:"thDefaut", directionTri:"1",
   numPage, quantiteParPage:"1000", codeLangue:"fr", rafraichirEtatPagination:"true"}`.
   Reponse : `{"d":{"Donnees":[{DateVote,Numero,Titre,VoteURL,SessionLegislature}],
   "NombreTotalDonnees":N,"NomRequete":"..."}}`.
4. **Pagination obligatoire** : l'endpoint plafonne a **1000** lignes par page
   (la session 42-1 en compte 1 250) ; iterer `numPage` jusqu'au total annonce.

**Ce qui ne marche pas** : appeler `window.RechercheTravaux()` remplit
`#grilleResultats` avec des **documents** (journaux des debats, feuilletons),
jamais les votes - c'etait le bug du collecteur avant le 2026-10-16. Un `curl`
direct sur la page-method renvoie **500** : elle depend de l'etat client.

### Méthode d'acquisition recommandée (par ordre de coût)

1. **Playwright (à exécuter localement)** : ouvrir la page, sélectionner la
   session, attendre le tableau, extraire les lignes. Le dépôt possède déjà
   Playwright (`e2e/`) ; un script dédié peut être lancé hors CI.
2. **Reproduire le postback** en Node/Python : récupérer `__VIEWSTATE` et
   `__EVENTVALIDATION` dans le HTML, puis POSTer avec `ddlChoixSessionLegislature`.
   Fragile (les jetons changent) mais sans navigateur.
3. **Repli documentaire** : le **Journal des débats** publie le texte des
   scrutins ; la page « Cheminement des projets de loi » donne l'étape et le
   résultat. Utile pour **vérifier** un vote précis, pas pour un tableau exhaustif.

## 2. Ville de Montréal - procès-verbaux du conseil

- **URL** : `https://montreal.ca/proces-verbaux` (page **rendue en JavaScript** : le HTML brut ne contient ni les liens ni les PDF, vérifié le 2026-10-06).
- **Obstacle** : sans navigateur, aucun document n'est listé.
- **Limite de fond** : au conseil municipal, une partie des votes se fait **à main levée** et n'est **pas nominative**. Il faut donc s'appuyer sur les **procès-verbaux** (résolutions adoptées, règlements) plutôt que sur un tableau nominatif - ce que signale déjà `political-data-sources.md`.
- **Vérifié le 2026-10-06** : le contenu de la page est injecté en JavaScript ; un navigateur chargé sans script ne renvoie que 2 ancres de navigation. Le collecteur (`--montreal`) liste les 83 liens de la page ; l'extraction des documents nécessite d'attendre le rendu et de cibler la liste (mode `--headed`).

### Méthode d'acquisition recommandée

1. **Playwright** : ouvrir la page, filtrer par type (« conseil municipal ») et
   par année, récupérer les liens, télécharger les PDF, en extraire les
   résolutions.
2. **Alternative** : les **règlements** et **résolutions** sont aussi indexés
   dans les « Documents officiels » de la Ville ; le règlement **20-20-20** en
   est un exemple déjà vérifié.

## 3. Ce qui est déjà acquis (ne pas refaire)

- **Fédéral** : liste exhaustive des divisions (XML), décompte par caucus.
- **Provincial (résultats)** : résultats 2022 et participation (Élections Québec).
- **Québec (électorat)** : crosstabs pondérés CES 2025 (`docs/technical/political-data-ces-2025-crosstabs.md`).
- **Votes cités ponctuellement** : loi 21 (73-35), loi 96 (78-29), loi 15, C-64, règlement 20-20-20.

## 4. Suite

- **Provincial : clos** (2026-10-16). Tableau exhaustif publie et cite dans le
  comparatif provincial FR/EN.
- **Municipal : pointeur** (`political-data-montreal-proces-verbaux.md`). Les
  proces-verbaux se consultent dans le repertoire officiel (Constellio) ; la
  compilation fine des resolutions reste optionnelle, les votes y etant souvent
  a main levee.

## 5. Endpoint decouvert (2026-10-11) - resolu et integre au collecteur

Les votes du registre ne sont **pas** dans le HTML : ils sont rendus par une
**page-method AJAX** appelée depuis `Rechercher()` :

```
POST https://www.assnat.qc.ca/Gabarits/RegistreDesVotes.aspx/Rechercher
Content-Type: application/json; charset=utf-8
X-Requested-With: XMLHttpRequest

{
  "motsCles": "",
  "sessionLegislature": "1611",
  "colonneTri": "Date",
  "directionTri": "Descending",
  "numPage": "1",
  "quantiteParPage": "25",
  "codeLangue": "fr",
  "rafraichirEtatPagination": "true"
}
```

Reponse attendue : `{ "d": { "Donnees": [ ... ], ... } }`. Les champs exacts de
chaque vote (date, titre, resultat, lien) sont **inconnus** jusqu'a la premiere
capture reelle ; le collecteur les dumpe desormais dans `/tmp/assnat-votes-*.json`.

**Ce qui ne marche pas.** Un `curl` direct (avec ou sans cookie de session, avec
ou sans `X-MicrosoftAjax`) renvoie **500** : la methode depend de l'etat client du
postback (jetons, pagination, `hdnNomRequete`). Il faut donc un **navigateur**,
mais on peut s'y contenter d'**intercepter la reponse XHR** au lieu de scraper le
DOM - ce que fait maintenant `collect-quebec-votes.mjs`.

**Suite** : lancer `node scripts/political-data/collect-quebec-votes.mjs --headed`
(ou headless si la session s'etablit), recuperer `/tmp/assnat-votes-*.json`, et
construire le tableau provincial a partir du schema observe.

## Références

- `docs/technical/political-data-sources.md` - inventaire des sources.
- `docs/technical/political-data-federal-votes-45.md` - votes fédéraux (fait).
- `docs/technical/blog-verification-backlog.md` - registre de vérification.
