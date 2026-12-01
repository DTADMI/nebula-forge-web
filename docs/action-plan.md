# Nebula Forge Web - Action Plan

> Landing page and product portfolio site for Nebula Forge Digital Studio.

**Last Updated**: 2026-10-02

---

## Legend

| Icon | Meaning |
|------|---------|
| ✅ | Done |
| 🟡 | In Progress |
| 🔜 | Next |
| 🗂️ | Backlog |

---

## Objective

Present the Nebula Forge Digital Studio brand, showcase the product portfolio (QuestHunt, Velvet Galaxy, StoryForge, etc.), and serve as the primary public-facing company website. Built with Next.js 16, Tailwind CSS v4, and i18n system. Fully static - no database, no admin, no CMS.

```
nebula-forge-web/
├── app/              ← Next.js App Router pages
├── components/       ← Layout, theme, home components
├── lib/              ← Feature flags, i18n, projects, data, email, validators
├── types/            ← TypeScript type definitions (barrel from lib/)
├── tests/            ← Vitest unit tests
├── e2e/              ← Playwright e2e tests
└── docs/             ← Technical documentation
```

---

## Completed

### Foundation

- [x] Next.js 16 App Router with TypeScript, Tailwind CSS v4
- [x] i18n system (Context pattern, EN/FR, ~170 keys, full parity)
- [x] Feature flags system (19 flags, `lib/feature-flags.ts`)
- [x] Static-first architecture - no database, zero infrastructure costs
- [x] Responsive mobile-first layout (320px+)
- [x] Dynamic metadata for SEO
- [x] PWA support and manifest
- [x] Vercel Analytics + Speed Insights
- [x] Contact/partner form email notifications (Resend)
- [x] `generateStaticParams` for blog posts
- [x] EN/FR i18n on all public pages (zero hardcoded English)

### Pages

- [x] Landing page (home, portfolio showcase with 10 products)
- [x] Projects page (upcoming products grid from `lib/projects.ts`)
- [x] About page (i18n)
- [x] Contact page (Resend email notification, i18n)
- [x] Careers page (i18n, `force-static`)
- [x] Partners page (Resend email notification, i18n)
- [x] Blog listing (i18n, locale-aware date formatting)
- [x] Blog detail (i18n, react-markdown, `generateStaticParams`)
- [x] Legal pages (terms, privacy, cookies - i18n, `force-static`)
- [x] Sponsors page (i18n, tier system, feature-flag gated)
- [x] 404 / error pages (i18n on all segment error boundaries)
- [x] Loading spinners (i18n on all segment loading states)

### Testing

- [x] Vitest unit tests (components, i18n, feature flags - 35 tests)
- [x] Playwright e2e tests (home, projects, blog)
- [x] Pre-commit hooks (lint, typecheck, test, build)
- [x] CI workflow (GitHub Actions)

---

## In Progress

_(aucun chantier en cours)_

## Planned

Les sujets d'articles demandés en passant vivent ici, et nulle part ailleurs : un registre séparé
dédiait une seconde source de vérité, et deux statuts qui se répondent finissent par se contredire
(voir la décision du 2026-11-12). La règle : une ligne « écrit » nomme son slug, et le slug doit
résoudre à `content/blog/<slug>.md`.

**Sujets d'articles : aucun en attente.** Le RAF éditorial est clos (dernier ordre : 269).

Les autres postes ouverts du projet, avec leur raison :

- **Crosstabs des firmes de sondage** (Leger, Pallas, CROP, Nanos) : **humaine**, pages en JavaScript ou en 403 et chiffres dans des PDF ; procédure et adresses dans `docs/technical/blog-raf-browser-tasks.md`.
- **17 liens en 403 éditoriaux** : **humaine**, l'agent ne peut pas confirmer ces pages et la constitution interdit d'écrire un lien non ouvert ; registre dans `docs/technical/blog-source-links-human-review.md`.
- **Liens Open Library non vérifiés** : **bloquée**, Archive.org a refusé l'adresse IP après environ 450 requêtes ; état de la couverture dans `docs/technical/blog-source-links-coverage.md`.
- **Commit bloque du depot racine** : le catalogue des modes (`nebula-forge/docs/technical/affichage-objectifs.md`) est ecrit mais **non commite**, parce que le garde de la fondation refuse tout commit pour deux raisons etrangeres a ce document : `ForgeMind model policy: 3 violation(s)` (`google/gemini-2.5-flash` absent du catalogue Pi) et un registre d'artefacts a regenerer. Reparation : `node scripts/audit-reusable-artifacts.mjs`, puis mettre l'identifiant de modele a jour dans la politique ForgeMind (`bash scripts/nf-portfolio-guards.sh` pour le detail).
- **Modes d'objectif « flux animés » et « évolution »** : **traqués**, non implémentés, parce que les documents actuels ne portent pas toujours l'horodatage ni l'état antérieur dont ils ont besoin ; critère d'entrée écrit dans `docs/technical/affichage-objectifs.md` (un document qui porte la donnée, et une question posée par une personne réelle).
- **Mesurer le coût du mode Tendances** : il dessine un nœud par groupe déclaré, donc son coût ne dépend plus du nombre de personnes, mais ce n'est pas mesuré ; critère : un temps de disposition et un temps d'image pour un document de 200 personnes en cinq groupes, consignés dans `docs/technical/affichage-objectifs.md`.
- **Import dégradé de la cartographie** : au-delà de 500 personnes le document est aujourd'hui **refusé**, alors que la doctrine demande un mode dégradé (mesures et options dans `docs/technical/affichage-et-limites.md`) ; critères : accepter jusqu'à 1 200 en agrégation imposée avec notice, refuser au-delà avec le chiffre, et mettre à jour le registre des limites avec sa garde.
- **Web Worker du laboratoire** : **attente d'un franchissement du seuil**. Le budget de paires et les modes dégradés sont en place (`lib/souche/budget.ts`), le seuil est mesuré mécaniquement (14,59 ms pour un budget de 16 ms), et le contrat du worker est écrit dans `docs/technical/affichage-et-limites.md` : état détenu par le worker, exécution par lots, jamais un instantané par génération (mesuré plus lent), et jamais d'entrelacement page/worker (le `Rng` ne se transfère pas).
- **Chantiers de la cartographie (relier, clavier, distances, etiquettes)** : **livres** le 2026-11-30 (commits `089d8c1`, `42f83c8`, `cc1854c`), etat et mesures dans `docs/technical/chantiers-cartographie-2026-11-30.md`.
- **Web Worker du laboratoire** : **attente d'une mesure**, le pire cas que le formulaire autorise coûte 14,23 ms par pas ; seuil et mesures dans `docs/technical/visualisation-3d.md`.
- **Relier deux personnes, les chemins de toile** (l'editeur sait deja choisir `from` et `to` sur un lien existant, et creer un lien reste le point faible) (decision du 2026-11-30 : tous les chemins, parce qu'une action doit etre atteignable de deux facons) : glisser entre deux noeuds en mode « relier », deux clics source puis cible, liste « relier a » dans le panneau de details, et deux selecteurs dans l'editeur ; criteres dans `docs/technical/chantiers-cartographie-2026-11-30.md`.
- **Accessibilite de la toile, les deux premiers chemins** (valide) : fleches pour deplacer le noeud selectionne avec annonce, et table triee par distance au noeud selectionne ; criteres dans `docs/technical/chantiers-cartographie-2026-11-30.md`.
- **Etiquettes en collision** (valide) : effacement conserve comme dernier recours, etiquettes affichees au survol, indication visuelle que l'element offre une action, candidats bornes plus trait de rappel, test de non-chevauchement et mesure du taux d'etiquettes posees ; criteres dans `docs/technical/chantiers-cartographie-2026-11-30.md`.

## Decisions

- **2026-10-02 - removing "Product case study pages with metrics".** The line first appeared
  as a placeholder (commit `fe5aa98`, 29 May 2026) and was promoted to "In Progress" during the
  static pivot (commit `651b1c6`, same day), replacing "Blog post editor (create/edit in admin)"
  which was dropped with the admin surface. It never named the metrics, their source, or an
  acceptance criterion. Frozen impact figures are not sourceable from this static repo and would
  go stale (EC-001, EC-017). Reintroduce only with a specification and a data source.
- **2026-11-12 - un registre éditorial séparé a été retiré.** `docs/editorial-backlog.md` avait été
  créé le même jour comme file des sujets d'articles, alors que ce plan est le traqueur RAF du
  projet : deux tables de sujets, c'est deux statuts à tenir, et le second finit par mentir. Les
  deux sujets en attente sont donc dans **Planned**, les cinq écrits dans **Done after this plan
  was written**, et la règle de vérification est écrite dans la section Planned.
- **2026-10-02 - removing "Vercel V0 theme builder integration".** Introduced in the same
  placeholder action-plan (`fe5aa98`) and mentioned nowhere else in the repo: `git log -S`
  "Vercel V0" returns only that commit. It named no spec, no user problem and no artifact, so no
  agent could execute it without inventing the requirement. This was the second occurrence of
  EC-017, so the rule is now enforced mechanically: `scripts/check-action-plan.mjs` rejects any
  open plan item that does not reference an artifact (`docs/...`) or a link.

## Done after this plan was written

- **Les autotests des trois outils de sources sont executes par la suite de tests**
  (2026-11-13). `match-source-dois.mjs`, `match-source-books.mjs` et
  `check-source-links-live.mjs` decident si une adresse entre dans le corpus, ou si un lien
  valide est declare mort. Leurs `--self-test` avaient ete lances a la main une fois et
  jamais rejoues : un autotest que personne ne lance est une garde qui n'existe pas.
  `tests/unit/source-tools-selftest.test.ts` les execute dans la suite unitaire, donc dans
  le hook pre-commit et en CI, sans reseau.

- ✅ `doge-quebecois-mini-usa-continuite-anticipation` (2026-11-13), FR + EN, Démocratie & Société.
  Le « DOGE québécois » comme débat réel et non comme insulte importée (Girard 2025, TVA 2026, QS
  2025), la continuité des textes (loi 9 sanctionnée le 2 avril 2026, loi 94 y compris les parents
  bénévoles, loi 11 permettant de modifier tout règlement sur recommandation d'un ministre
  économique, seuils d'immigration 45 000 puis 35 000), les trois transferts que la comparaison avec
  les États-Unis décrit correctement et ceux qu'elle exagère (pas d'« ICE québécoise » : une
  infrastructure de sélection), ce que produit la sélection nationale, la méthode d'anticipation, un
  bloc de débunkage, et les quatre leviers qui peuvent encore arrêter la direction.

- ✅ `voter-sans-se-faire-avoir-promesses-regret-depolitisation` (2026-11-13), FR + EN, Démocratie &
  Société. Le regret post-électoral traité comme information, pas comme naïveté : les trois sens de
  « j'ai été trompé » (promesse non tenue, promesse tenue payée ailleurs, promesse qui n'en était pas
  une), ce que la recherche dit des promesses (la plupart tenues, mais abandon sélectif des coûteuses,
  Polimètre de l'Institut Savoie), le contrat sans juge, les faits québécois datés (5 octobre, 21
  octobre, déficit 5,2 contre 6,3), la dépolitisation comme produit (participation 66,9 %, 18,5 % des
  inscrits, confiance 16 %), une méthode en cinq gestes, un bloc de débunkage, et l'ancrage québécois.

- ✅ `partielles-decembre-2026-centre-cout-gauche-scenarios` (2026-11-13), FR + EN, Démocratie &
  Société. Les partielles du 7 décembre 2026 (Laurier–Sainte-Marie, Rosemont–La Petite-Patrie,
  Saint-Hyacinthe–Bagot–Acton) : bilan Carney acte par acte (C-39 retour au travail, C-30 pesticides,
  privatisation de quatre aéroports dont Montréal, budget « d'austérité et d'investissement »),
  pourquoi le centre coûte, ce que la droite ferait de plus, ce que la gauche changerait, les deux
  sophismes du vote utile, quatre scénarios chiffrés en facture, un bloc de débunkage, l'ancrage
  québécois, et un approfondissement sur le mode de scrutin. Sources : SCFP Québec, Radio-Canada,
  *Ottawa Citizen*, Canada.ca, Vote-Scope et 338Canada.

- ✅ `faire-disparaitre-metier-notaire-monopole-tarif` (2026-11-12), FR + EN, Économie politique.
  Décomposition des « frais de notaire » (droits et taxes majoritaires, émoluments, débours), tarif
  proportionnel en France contre honoraires au travail au Québec, comparaison internationale
  (assurance titre, escrow, registre foncier, Notar), les quatre pertes d'une suppression, l'échec
  des réformes 1959-2015, et la proposition : séparer la fonction publique du prix privé.

- ✅ Volet « récits universels » : `monomythe-campbell-single-story-adichie-recits-universels`
  (2026-11-12), FR + EN, Culture & Médias. Le monomythe de Campbell (1949, dix-sept étapes,
  lecture jungienne), sa contestation folkloristique (index ATU, échantillon choisi, méthode non
  falsifiable), son passage en manuel de scénario (Vogler 1992) et en influence documentée sur
  Lucas ; le « récit unique » d'Adichie (TEDGlobal 2009, le stéréotype incomplet plutôt que faux) ;
  et la contradiction : le monomythe est le récit unique du récit. Renvoi cousu dans la note
  W.E.I.R.D. (corps et bloc de lecture), FR et EN.

- ✅ Volet « point de vue situé » : `point-de-vue-weird-harry-potter-oeuvres-populaires`
  (2026-11-12), FR + EN, Culture & Médias. Le sigle W.E.I.R.D. (Henrich, Heine et Norenzayan
  2010 : 96 % des échantillons pour 12 % de la population mondiale), ses critiques, puis la
  lecture de Harry Potter (école et internat, baguette personnelle, sort comme compétence,
  banque et monnaie non décimale, mérite scolaire, maison comme caste, loi de Gamp et chaîne
  d'approvisionnement absente) et l'extrapolation à Star Wars, au Seigneur des Anneaux, à Dune
  et aux jeux vidéo.

- ✅ Axe anticarcéral, volet social : `desaffiliation-manque-liens-insertion-isolement-punitif`
  (2026-11-12), FR + EN. Le manque de liens comme variable mesurée (Hirschi 1969, Castel 1995,
  Sampson et Laub 1993), la marque du casier (Pager 2003), l'isolement clinique (Haney 2003),
  la récidive lue comme mesure de l'après-peine (BJS 2018), le logement d'abord (*At Home/Chez
  Soi*, Montréal), et la boîte à outils québécoise.

- ✅ Axe anticarcéral : `mouvements-anti-carceraux-abolitionnisme-penal` (2026-11-12), FR + EN.
  Histoire datée du mouvement (sociétés de réforme, Attica 1971, Critical Resistance 1997-1998),
  *Golden Gulag* comme analyse du débouché, deux baisses documentées (Pays-Bas, Finlande),
  deux défaites documentées (Rikers, « defund »), la distinction réforme réformiste / non
  réformiste (Gorz 1964), la surreprésentation autochtone au Canada et au Québec (32 % du
  fédéral pour 5 % de la population ; Viens 2019, 142 recommandations), et ce que l'abolition
  doit construire.

- ✅ Série « genre, chasse aux sorcières et fabrication de monstres », article d'ouverture :
  `chasse-aux-sorcieres-designation-coupables-fabrication-monstres` (2026-11-12), avec sa paire
  EN. Cas datés et sourcés : Ghana (Akua Denteh, 2020 ; camps de Gambaga et Kukuo ; projet de
  loi non adopté), Inde (Bihar 1999, Assam 2015), Papouasie-Nouvelle-Guinée (abrogation du
  Sorcery Act en 2013), Arabie saoudite (unité anti-sorcellerie, Fawza Falih), plus les cas
  contemporains sans surnaturel (Corée du Sud, Japon, Maroc) et le parallèle mesuré sur les
  programmes de diversité (Forscher 2019, Dobbin et Kalev 2016). Portail et cas :
  `docs/technical/research-genre-chasse-aux-sorcieres.md`.

- ✅ Les deux sujets éditoriaux mis en attente le 2026-11-11 sont écrits et vérifiés (2026-11-12),
  chacun avec sa paire FR/EN et ses sources : `scene-empruntee-critique` (l'anatomie de la scène
  empruntée, six modes, la lignée Hamlet-Stoppard-Rhys-Daoud, la règle de droits issue de
  *Suntrust* 2001, l'ancrage québécois Tremblay et Perrault) et `enfants-prodiges-syndrome`
  (effet grand poisson/petit étang, la cote R comme étang institutionnalisé, l'identification
  comme dossier administratif, la classe d'erreurs que l'intelligence ne corrige pas).
  Vérification : `pnpm build:blog && pnpm check:blog` (207 notes), `pnpm check:plan`.

- ✅ Cinq éditoriaux demandés en 2026 et écrits, listés avec leur slug pour que ce plan ne les
  redemande pas : `harry-potter-critique-hpmor-magicians-reponses`,
  `mythe-leaders-figures-messianiques-mouvements-sociaux`,
  `mythe-raretescarcity-penurie-artificielle-capitalisme`, `mythes-esthetiques-souffrance-art-beaute`,
  `police-jaywalking-controle-capital`. Chacun résout à `content/blog/<slug>.md`, et à son
  `.en.md`.

- ✅ Portfolio project detail pages (`app/projects/[slug]/page.tsx`) with `generateStaticParams`, `revalidate=3600`, EN/FR i18n (`projectDetail.*` keys), status/category/features/technologies display, and navigation from `/upcoming` cards
- ✅ Newsletter Resend integration (`app/actions/subscribe-newsletter.ts`, `lib/email.ts` `subscribeNewsletter` - the form was no longer a mock)
- ✅ Local authoring tool for blog notes (`pnpm author`, localhost only, never deployed - see `docs/technical/blog-content-management.md`). This is not a site CMS: the public site stays fully static with no database, no admin route and no API route.

---

## 2026-05-29 Implementation Status

### Architecture
- Context-based i18n system (cross-project pattern): `lib/i18n/`
- Default locale: `fr` (Quebec French)
- EN/FR full parity (~170 keys each)
- Fully static data: `lib/data.ts`, `lib/projects.ts`
- Email via Resend: `lib/email.ts`
- Feature flags: 19 total, 17 active, 2 experimental disabled

### Features
- [x] Public landing page with portfolio showcase (10 products including Glyph Weaver, QuestHunt Mobile, Collectometal, ClaimCompass)
- [x] Contact/partner forms → Resend email to nebula.forge.digital.studio@gmail.com
- [x] Responsive mobile-first layout (320px+)
- [x] Dynamic SEO metadata, PWA support
- [x] Segment-level error boundaries and loading states (all i18n)
- [x] Dynamic HTML lang attribute based on locale
- [x] Sitemap with blog post URLs and /careers
- [x] robots.txt disallows crawler access to non-existent paths
- [x] Sponsors page with tiers (platinum, gold, silver, community partner)
- [x] Newsletter signup component on home page (Resend-ready mock)
- [x] Legal pages fully i18n'd (terms, privacy, cookies - EN/FR)
- [x] Feature flags documentation (`docs/technical/feature-flags-testing.md`)
- [x] Three new projects added: QuestHunt Mobile, Collectometal, ClaimCompass

### Flags
- 21 of 21 feature flags active
- 0 experimental disabled
