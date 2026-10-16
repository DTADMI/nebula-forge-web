# Memo - taches du RAF blog qui exigent un navigateur

**Proprietaire** : Nebula Forge Web · **Derniere mise a jour** : 2026-10-16

**Statut** : il ne reste **qu'une** tache reellement manuelle (les crosstabs des
firmes). Le registre des votes de l'Assemblee nationale est desormais collecte
**automatiquement** (Chromium headless) et les proces-verbaux de Montreal sont
ramenes a un **pointeur** documente.

Prerequis, une seule fois :

```bash
cd /data/git/nebula-forge/nebula-forge-web
pnpm exec playwright install chromium
```

---

## 1. Votes de l'Assemblee nationale du Quebec - AUTOMATISE

**Commande** (aucun navigateur interactif) :

```bash
node scripts/political-data/collect-quebec-votes.mjs > docs/technical/political-data-quebec-votes.md
```

**Mecanisme** (resolu le 2026-10-16) : charger le registre, retirer le bandeau
Didomi, choisir la session dans
`#ctl00_ColCentre_ContenuColonneGauche_ddlChoixSessionLegislature`, cliquer
`input.btnRechercheVotes`, puis lire la page-method
`POST /Gabarits/RegistreDesVotes.aspx/Rechercher` (`quantiteParPage=1000`,
**pagination obligatoire** : la session 42-1 compte 1 250 divisions). Le
collecteur ecrit aussi le JSON brut
(`docs/technical/political-data-quebec-votes.json`).

**Resultat** : **2 336 divisions** des sessions 43-3 a 42-1. **Attention** : le
registre ne couvre que les votes **par appel nominal** depuis la 42e legislature
(la plus ancienne capture est le 2019-11-21) ; la loi 21 (16 juin 2019) reste a
verifier dans le *Journal des debats*.

Ne **pas** appeler `window.RechercheTravaux()` : la recherche generique remplit
`#grilleResultats` avec des documents, jamais les votes.

---

## 2. Proces-verbaux de la Ville de Montreal - POINTEUR

**Commande** (liste les acces officiels) :

```bash
node scripts/political-data/collect-quebec-votes.mjs --montreal > docs/technical/political-data-montreal-proces-verbaux.md
```

L'ancienne URL `montreal.ca/proces-verbaux` repond desormais « page introuvable ».
La page vivante est `montreal.ca/conseils-decisionnels/conseil-municipal` ; les
archives (ordres du jour, proces-verbaux) se consultent via le portail
`ville.montreal.qc.ca` et le **repertoire des documents officiels** (Constellio,
`mtl.ged.montreal.ca`).

**Rappel de fond** : au conseil, une partie des votes est **a main levee** (non
nominative). La source utile est le **proces-verbal** (resolutions et
reglements), pas un tableau nominatif. La compilation fine des resolutions reste
optionnelle.

---

## 3. Crosstabs des firmes de sondage (Leger, Pallas) - MANUEL

**Pourquoi manuel** : les pages agregateurs sont rendues en JavaScript ou
protegees (HTTP 403), et les crosstabs detailles sont dans des **PDF**.

**URLs a ouvrir dans un navigateur** :

- `https://www.poliwave.com`
- `https://338canada.com/demopolls.htm`
- les pages « crosstabs » / « tableaux croises » des maisons **Leger**, **Pallas**, **CROP**, **Nanos**.

**Ce qu'il faut extraire** : intentions de vote croisees par **age**, **genre**,
**region**, **langue**, **revenu** (Quebec / Canada), avec la **date** du sondage
et la **taille d'echantillon**.

**Verifier / consigner** :

- Noter pour chaque chiffre : firme, date, echantillon, marge d'erreur.
- Comparer aux crosstabs CES 2025 deja produits
  (`docs/technical/political-data-ces-2025-crosstabs.md`) : les ecarts doivent
  s'expliquer (vote **declare** vs intentions, methode, ponderation).
- Ne publier un chiffre de firme que s'il est **lu dans le PDF source**, pas dans
  un resume d'agregateur (NF-RIGOR-002).

---

## 4. Apres chaque collecte

```bash
cd /data/git/nebula-forge/nebula-forge-web
pnpm check:blog          # garde-fous, dont la parite FR/EN
```

Puis committer les fichiers generes dans `docs/technical/`, et **relier** la
donnee a la note concernee (section « Depouillement ») plutot que de la laisser
isolee.

## References

- `docs/technical/political-data-quebec-votes-plan.md` - mecanismes reverses et methode.
- `docs/technical/political-data-sources.md` - inventaire complet des sources.
- `docs/technical/blog-verification-backlog.md` - registre de verification (NF-BLOG-007).
