# Point de phase : blog NFW

**Dernière mise à jour** : 2026-10-19 · **Propriétaire** : Nebula Forge Web

Ce fichier garde l'état hors du contexte de l'agent aux frontières de phase
(NF-TURN-001). Il ne remplace pas les files générées, qui sont la source de
vérité.

## Files générées (source de vérité)

| File | Commande | État |
| --- | --- | --- |
| `blog-style-backlog.md` | `node scripts/audit-blog-voice.mjs --write` | **vide** (0 note sur 157 au 2026-10-19 ; le corpus compte 207 notes au 2026-11-12) |
| `blog-verification-backlog.md` | `node scripts/check-blog-verification.mjs` | clos |
| `blog-posture-audit.md` | `node scripts/audit-blog-stance.mjs` | 111 notes à relire (sur 156) |

## Phases closes

- **Style (voix humaine)** : 92 notes réécrites FR+EN, file vidée. Cause racine du
  dernier faux positif corrigée dans `scripts/audit-blog-voice.mjs` (densité de
  gras et comptage de mots sur le même périmètre).
- **Registre de vérification** : clos.
- **Blogue QH** : repli bilingue clos.

## Phase ouverte : posture éditoriale

Cible : notes de **mécanisme général** où un contre-exemple réel existe (jamais
d'exemple décoratif). Chaque ajout est **cousu** dans le texte (NF-LANG-003), FR
et EN, sources en fin de texte. Vérifier les faits avant d'écrire.

Lots livrés : 60 (`de-marchandiser-services-imposes-etat` : iltizam ottoman,
Permanent Settlement ; `ecole-machine-*` : Nyerere, alphabétisation cubaine),
61 (`democratie-directe-*` : Porto Alegre/Kerala ; `bibliotheque-*` : Tombouctou,
sac de 1591, exode de 2012-2013).

**Chantier « mécanismes de domination » (2026-10-28), vingt-sept notes bilingues,
ordres 159 a 185** : ouverture par `territoire-enregistre-fabrication-titre-propriete`
(159), cloture provisoire par `formulaire-comme-mur-langue-administrative` (185).
Entre les deux, dans l'ordre : `qualifier-genocide-mot-seuil-refus`,
`territoire-devient-ressource-pillage-extractivisme`,
`delocaliser-frontiere-asile-sous-traite-externalisation`,
`dette-arme-souverainete-comptes-coloniaux`,
`travail-force-contemporain-mise-en-regle`, `droit-du-travail-conquete-jamais-don`,
`mesurer-chiffres-bataille-politique`, `capture-reglementaire-regle-sert-regules`,
`vocabulaire-ennemi-propagande-guerre`, `meritocratie-reproduction-elites`,
`test-comme-arme-alphabetisation-exclusion-civique`,
`impot-fabrique-etat-consentement`, `recensement-compter-les-gens-pouvoir`,
`impot-du-sang-service-militaire-citoyennete`, `droit-asile-invention-politique-definition`,
`dette-ecologique-budget-carbone-repartition`, `propriete-intellectuelle-enclos-savoir`,
`protection-sociale-qui-merite-aide`, `heritage-institution-publique-repartition`,
`aide-humanitaire-neutralite-economie-politique`,
`terre-etrangers-propriete-fonciere-souverainete`,
`zones-grises-juridiques-detention-competence`, `dette-publique-qui-detient-decide`,
`travail-tache-version-algorithme-plateformes`.
Fil conducteur : c'est la capacite de **faire appliquer** une regle (juge, inspecteur,
registre, mesure, delai) qui decide si elle existe. Recouvrement vérifié a chaque
note par `scripts/audit-blog-topic-overlap.mjs` : une seule paire au-dessus du seuil
dans tout le corpus (les deux programmes electoraux montrealais, 6,6 %), aucune
entre ces vingt-sept notes.

## Outils ajoutes au chantier (2026-10-28)

- `scripts/relink-blog-sources-openlibrary.mjs` : second catalogue **Archive.org**
  (mêmes gardes de titre, auteur, annee).
- `scripts/patch-source-footer.mjs` : remplacement **dans le pied de sources
  seulement**, avec assertion « exactement 1 occurrence ».
- `scripts/list-unlinked-sources.mjs` : inventaire FR **et** EN des entrees sans lien.
- `scripts/check-blog-content.mjs` : garde anti-double-lien (URL repetee, plus d'un
  lien Open Library par entree).
- `scripts/audit-blog-topic-overlap.mjs` : recouvrement textuel entre deux notes
  (detection de doublon). **Branché dans `check:blog`** avec `--fail` au seuil 0,06 :
  les paires relues sont declarees dans `scripts/topic-overlap-allowlist.json`
  (raison obligatoire), et une entree devenue obsolete fait echouer la garde.
  Preuve mecanique : seuil 0,06 -> code 0 (1 paire acceptee) ; seuil 0,20 -> code 1
  (entree obsolete) ; seuil 0,02 -> code 1 (2 paires non declarees).
- `docs/technical/blog-source-links-human-review.md` : registre des 403.

## Poste audio : la decision est déjà prise (vérifié le 2026-11-13)

Le checkpoint repete depuis le debut de la session que le portage de la voix neuronale dans
VoxForge attend une decision d'architecture. **C'etait faux.** Le document
`voxforge/docs/plan-voix-neuronale-sans-serveur.md` tranche déjà, avec des mesures :

- **telecharger le modele a la demande** (60,3 Mo par langue, dans l'OriginPrivateFileSystem,
  avec consentement et empreinte SHA-256) et **embarquer le runtime** (~11,3 Mo : ONNX Runtime
  SIMD 10,7 Mo, phonemiseur 0,6 Mo) ; embarquer les 149,4 Mo est refuse, mesure a l'appui ;
- **hote du moteur** : page d'evenements en Firefox, **document hors ecran** en Chromium, un
  service worker ne pouvant pas creer le `Worker` du modele (trois essais reels consignes) ;
- **moteur déjà ecrit et teste** pour la surface web (`shared/tts/neural/neural-voice.ts`,
  cache de synthese, huit assets verifies par empreinte).

Ce qui reste n'est donc pas une decision mais un **chantier de six etapes**, ecrit dans le
document (assets, manifeste, adaptateur du fond, ordre des moteurs, exception de taille nommee,
tests e2e) : c'est du travail VoxForge, pas NFW, et il demande des passes dans ce depot-la avec
verification navigateur. Le serveur local (`install-piper-sidecar.sh`, `enabled/active`,
`ok:true`) reste l'état par défaut tant que ce chantier n'est pas fait.

**Lecon pour ce checkpoint** : ne pas inscrire « en attente d'une decision » sans avoir rouvert
le document de decision. Dix passes ont redemande un arbitrage qui etait ecrit depuis le
2026-11-09.

## Page /suivi : retirée le 2026-11-28

La page **`/suivi`** rassemblait six dossiers législatifs et réglementaires avec leur état daté et leur
source officielle. Elle a été **retirée de l'architecture publique** : ce n'était pas une page pour
lectrices et lecteurs, et les états datés relèvent de la veille interne, pas d'une surface éditoriale.

Ce qui reste : le contenu des six dossiers est archivé dans
`docs/technical/veille-legislative.md` (document de travail), avec sa date de vérification et ses
sources. Les liens `/suivi` ont été retirés des trois notes qui les portaient, ainsi que l'entrée de
navigation, les chaînes i18n, le module `lib/suivi.ts` et le test d'expiration.

**Leçon conservée** : la page avait été publiée avec ses textes français sans accents, et seule une
requête HTTP sur l'URL de production l'avait montré. Le garde `tests/unit/french-accents.test.ts`
reste en place : il vérifie l'INTERFACE, où aucune excuse n'existe. Un état daté qui vieillit sans que
personne ne le voie reste un défaut ; le remède est désormais la veille interne datée, pas une page
publique.

## État consolidé de la session du 2026-11-13

Cette passe a produit quatre notes, une page, six gardes et quatre outils de sources. L'état complet
ci-dessous a été vérifié à la fin de la session, pas au fil de l'eau.

| Poste | État vérifié |
| --- | --- |
| Sujets d'articles | clos : quatre notes livrées (partielles du 7 décembre, regret post-électoral, « DOGE québécois », W.E.I.R.D. dans Harry Potter) |
| Page `/suivi` | retiree le 2026-11-28 ; contenu archive dans `docs/technical/veille-legislative.md` |
| Gardes nouvelles | 5 : posture déclarative vérifiée, découpage des entrées de sources, expiration de `/suivi` (retirée avec la page), accents du français dans l'interface, accents partagés entre quatorze projets |
| Accents dans les projets | NFW 21 chaînes, quest-hunt-web 34, velvet-galaxy 2, pi-studio 2, gamehub 2, claim-compass 3, collectometal 7, fiscal-compass 1, quest-hunt-mobile 20 ; un test par projet |
| Couverture des liens | **73,7 %** (1 581 sur 2 144), contre 71,6 % en début de session |
| DOI ajoutés | 50 (40 par Crossref, 10 chapitres tranchés à la main) |
| Œuvres ajoutées | 43 par Open Library (titre, œuvre et auteur concordants) |
| Liens vérifiés en direct | DOI : 249 (131 accessibles, 116 protégés par les éditeurs, **0 mort**) ; Wikipédia : 663 (**0 mort**) |
| Outils de sources | 3, chacun avec `--self-test` **branché dans la suite unitaire** (`tests/unit/source-tools-selftest.test.ts`) |
| Suite de tests | **368 tests**, 36 fichiers, verts ; `tsc` propre ; parité FR/EN sans écart ; posture sans déclaration non appuyée |
| Blocages | 35 liens en 403 éditoriaux (navigateur humain) ; 266 liens Open Library non vérifiés (adresse IP bloquée après environ 450 requêtes) ; commits VoxForge non poussés (jamais demandés) |

Les quatre outils de sources portent chacun un autotest sur leur fonction de décision, parce que c'est
la seule partie capable de faire entrer une adresse fausse ou de déclarer mort un lien valide. Trois
défauts de ces outils ont été trouvés en les exécutant, pas en les relisant : une limite de débit
Crossref prise pour une absence de source (quatre appariements au lieu de 42), un DOI de chapitre
attribué à une citation de livre (Zuboff), et un 403 pris pour un lien mort.

## Postes en attente
- **Outil de posture fiabilise le 2026-11-12 (voie declarative).** L'audit ne lisait que du
  vocabulaire : une note correctement documentee etait comptee « sans exemple hors Occident » parce
  qu'un mot manquait dans une liste fermee (Japon, Coree, Empire ottoman, Maurice, Java, Benin : cinq
  elargissements successifs, dont trois ont fait sortir des notes dont le contenu etait déjà juste).
  La regle est desormais double, et la seconde prime :
  (1) **declaration dans le frontmatter**, `stance:` suivi de la dimension et de sa référence
  (`horsOccident: "Bengale"`), qui ne compte que si la référence **apparait litteralement dans le
  corps** ; une declaration non appuyee est signalee et la dimension retombe sur le lexique ;
  (2) repli sur les marqueurs lexicaux, comme avant.
  Module pur `scripts/lib/blog-stance.mjs` (teste : `tests/unit/blog-stance.test.ts`, 11 cas), audit
  `--strict` qui echoue sur une declaration non appuyee. Preuve mecanique en conditions reelles : la
  première declaration posee (`materialiste: "Compagnie des Indes"`) a été refusee par la garde, le
  texte disant « Compagnie anglaise des Indes orientales » ; corrigée, l'audit --strict repasse a zero.
  Trois notes declarent desormais leur posture (registre de capture, notariat, elections quebecoises).

- **File de posture : VIDE le 2026-11-12 (111 notes au depart).** Trente-neuf notes traitees, chacune
  avec une source savante vérifiée : `test-comme-arme-alphabetisation-exclusion-civique` (Kousser,
  Mamdani), `zones-grises-juridiques-detention-competence` (Anghie, Alexander, 13e amendement),
  `travail-enfants-chaine-approvisionnement` (filatures de soie de Nagano, DOI 10.3390/socsci2010023 ;
  Tsurumi 1990) et `travail-tache-version-algorithme-plateformes` (Gray et Suri, *Ghost Work*, 2019,
  plus la filiation du travail a la tache, XVIIe-XVIIIe siecle) ; puis `semences-dependance-construite`
  (Punjab, DOI 10.30541/v32i1pp.69-86) et `villes-service-public-sans-droit-endettement` (dette
  ottomane et administration de la dette publique de 1881, Pamuk 2000) ; puis
  `surveillance-travail-mesurer-personne` (registres des engages a Maurice, Cambridge UP 2021,
  Tinker 1974) et `terre-etrangers-propriete-fonciere-souverainete` (declaration de domaine a
  Java, Brill 1983) ; puis `meritocratie-reproduction-elites` (keju chinois, Miyazaki 1976 ; Indian Civil
  Service, concours de 1855) et `protection-sociale-qui-merite-aide` (conditionnalite de l'ajustement
  structurel, Stiglitz 2002).
  **Marqueur hors-Occident elargi** (2026-11-12) : la liste fermee ne couvrait ni Maurice, ni Java, ni
  le Pakistan, ni l'Amerique andine et centrale, ni l'Asie du Sud-Est hors Vietnam/Cambodge/Laos. Un
  marqueur doit couvrir les cas qu'il pretend mesurer ; les notes documentees etaient comptees a tort
  comme manquantes. Quatrieme elargissement le même jour (Benin, Togo, Gabon, Libye, Yemen, Golfe,
  Asie centrale, Caucase) : `pillage-objets-musees-enjeu-politique` documentait déjà les bronzes du
  Benin de 1897 et etait comptee « sans exemple hors Occident » parce que le mot Benin n'etait pas
  dans la liste.
- **Onzieme note de posture** : `langue-confisquee-ecole-interdiction-langues` gagne le versant
  materiel (Ngugi wa Thiong'o, *Decolonising the Mind*, 1986 : amende pour la langue maternelle a
  l'école kenyane, anglais comme condition d'acces au salaire formel et a la fonction publique).
  **Douzieme et treizieme notes** : `propriete-intellectuelle-enclos-savoir` (biopiraterie : brevet
  europeen sur le neem delivre en 1995 et revoque en 2000, *Nature Biotechnology* 2005 ; l'exclusion
  passe par la forme de la preuve, comme pour un titre foncier) et `impot-fabrique-etat-consentement`
  (capitation coloniale exigible en monnaie : l'impot produit la main-d'oeuvre, la contestation est
  traitee comme une rebellion, Duke UP 2012).
  **Quatorzieme et quinzieme notes** : `ou-va-benefice-fiscalite-entreprises` (capitulations ottomanes :
  le premier paradis fiscal est un traite, *Sociology of Islam* 2017) et
  `mythe-immigration-accueil-charite-maison-frontieres` (Ouganda : dotation de terre et droit au
  travail au lieu de l'hospitalite, *Land* 2022).
  **Seizieme et dix-septieme notes** : `eau-service-quon-ne-peut-pas-couper` (qanats iraniens : regle
  d'acces et obligation d'entretien plutot que tarif, cooperation territoriale, *Water History* 2019) et
  `mesurer-chiffres-bataille-politique` (recensements coloniaux des castes aux Indes, 1871-1921 : la
  mesure fabrique une partie de ce qu'elle compte, *Histoire sociale* 2012).
  **Note C-39, analyse de fond (2026-11-12)** : le texte de première lecture a été telecharge depuis
  parl.ca et **compte mecaniquement** (520 686 caracteres). Corrections apportees a partir de ce
  comptage : 358 articles (et non 361), « le ministre peut » 77 fois (et non 70), « est repere »
  38 fois plus 6 variantes au pluriel (et non 49). Deux sections ajoutees : « Ce que le texte change,
  clause par clause » (permis d'especes en peril soustraits a la Loi sur les textes reglementaires et
  conditions « realisables » ; exemption des eaux navigables par arrete ministeriel ou decret ;
  credits d'habitat dans la Loi sur les peches ; arbitrage et suspension du droit de greve ; CCSN
  comme autorite responsable) et « Notre lecture : la certitude comme rapport social » (materielle,
  decoloniale, anti-imperialiste, ecologique, humaniste).
  **Note C-39 (bloc de profondeur)** : completee le 2026-11-12 sur autorisation explicite (bloc `Approfondir` / `Go deeper`
  sur la fiction juridique, avec le résumé législatif de la Bibliotheque du Parlement, le renvoi en
  comité du 8 octobre 2026, la fiche LEGISinfo et l'enonce concernant la Charte). Faits du texte
  verifies independamment : projet de loi reel, depose le 21 septembre 2026, plus de 240 pages.
  **Conflit d'arbre signale le 2026-11-12** : une autre session a depose
  `content/blog/certitude-reglementaire-c39-marchandise-du-temps.{md,en.md}` et modifie
  `.agents/skills/blog-writing-style/SKILL.md` dans le même arbre. Le fichier genere
  `lib/blog-posts.generated.ts` les référence : le commit de cette passe ne peut donc pas etre pousse
  avant que cette session commite ses propres fichiers, sinon la garde de fraicheur de la CI echoue
  sur `main`.
  **Correction d'outil** : `scripts/audit-blog-stance.mjs` ne reconnaissait ni le Japon ni la Coree
  comme exemples hors-Occident, ce qui rendait le marqueur aveugle a l'Asie de l'Est ; ajoutes.
  Ajout de l'Empire ottoman et de la Turquie pour la même raison (mise sous tutelle financiere
  non europeenne).

- **Axe « recits universels » : deux notes, 2026-11-12.** (1)
  `point-de-vue-weird-harry-potter-oeuvres-populaires` (le sigle W.E.I.R.D., 96 % des
  echantillons pour 12 % de la population mondiale) et (2)
  `monomythe-campbell-single-story-adichie-recits-universels` (Campbell contre Adichie : le
  monomythe est le recit unique du recit). Les deux notes se citent mutuellement, couture dans le
  corps et non en annexe. Corpus : 211 notes. Recouvrement vérifié, aucune paire nouvelle.
  **Limite levee le 2026-11-12** : la critique du monomythe est desormais citee en source
  savante et non en vulgarisation (dossier de revue 2024, DOI 10.1080/25741136.2024.2333649,
  formule « Hollywood McMyth » de C. P. Nield ; contraste Propp 1928 ; méthode folkloristique de
  Dundes 1976 ; comparaison Propp-Campbell, DOI 10.1111/jpcu.70010). La source de vulgarisation
  (Big Think) a été retiree du pied de sources.

- **Axe anticarceral : deux notes, 2026-11-12.** (1) `mouvements-anti-carceraux-abolitionnisme-penal`
  (le mouvement : histoire, organisations, victoires et defaites). (2)
  `desaffiliation-manque-liens-insertion-isolement-punitif` (le mecanisme social : manque de
  liens, desaffiliation, marque du casier, isolement clinique, logement d'abord). Corpus : 210
  notes. Recouvrement vérifié, aucune paire nouvelle.
  **Reste ouvert sur cet axe** : aucune donnee ouverte ne mesure l'effet des maisons de
  transition quebecoises (les evaluations federales existent, pas les quebecoises consolidees) ;
  la comparaison internationale de recidive reste non concluante par défaut de definitions
  communes, et les deux notes le disent au lieu de citer un taux.
 Note `mouvements-anti-carceraux-abolitionnisme-penal`
  (FR + EN, ordre 207, Justice & Societe), 209 notes au corpus. Angle distinct de
  `justice-reparatrice-prisons-alternatives-couts-prevention` : c'est le **mouvement**
  (histoire, organisations, strategies, victoires et defaites), pas la comparaison des couts.
  Recouvrement vérifié par `audit-blog-topic-overlap.mjs --fail` : aucune paire nouvelle.
  **Reste ouvert sur cet axe** : les données de population carcerale quebecoise (provincial)
  ne sont pas consolidees dans une source ouverte unique ; l'evaluation chiffree des mesures
  extrajudiciaires (Equijustice, comites de quartier) n'existe pas dans les sources ouvertes,
  donc la note cite des dispositifs, pas des effets mesures.
- **Serie « genre, chasse aux sorcieres et fabrication de monstres » : ECRITE le 2026-11-12.**
  Article d'ouverture `chasse-aux-sorcieres-designation-coupables-fabrication-monstres`
  (FR + EN, ordre 206), publie après `build:blog` + `check:blog` (208 notes). Il tient la
  these sur A + B + C et **corrige D** explicitement (formes et opportunites différent,
  pas d'identite comportementale : Archer 2004 sur l'agression physique directe).
  Cas traites, tous dates et sources : Ghana (Akua Denteh 2020, camps de Gambaga et de
  Kukuo, projet de loi non adopte, Amnesty), Inde (Bihar 1999, Assam 2015 avec
  assentiment en 2018), Papouasie-Nouvelle-Guinnee (Sorcery Act de 1971 abroge en
  juillet 2013, en même temps que l'elargissement de la peine de mort), Arabie saoudite
  (unite anti-sorcellerie, Fawza Falih), Corée du Sud (fecondite 0,75 en 2024, plus
  grand ecart salarial de l'OCDE), Japon (75,8 % du salaire masculin, plus de cinq fois
  le travail non remunere, FMI 2024), Maroc (Moudawana 2004, reforme annoncee en 2023),
  et le parallele racisme mesure (Forscher 2019 : 492 etudes, 87 418 participants ;
  Dobbin et Kalev 2016). Portail et table des cas :
  `docs/technical/research-genre-chasse-aux-sorcieres.md` (sections 4 et 4.1).
  **Ce qui reste ouvert pour cette serie** : les series temporelles comparables sur les
  accusations (Inde, Ghana, PNG) n'existent pas dans les sources ouvertes, donc l'article
  cite des cas et des lois, pas des taux ; la litterature sur les effets de retour
  (backlash) est **documentee depuis le 2026-11-12** (section 4.2 du portail : Mansbridge et Shames
  2008, revue de preuves QUT/Deakin, ONU Femmes 2025, backlash après quotas), avec une limite
  ecrite : aucune de ces sources ne mesure un effet sur les comportements violents. **Russie et Islande : FAIT le 2026-11-12** - Islande
  1625-1683, 21 brûlés, environ 90 % d'hommes sur environ 120 proces ; Russie (Moscovie),
  environ 75 % d'hommes accuses et environ 10 % d'executions (CSSH 2003), ce qui etaye la
  correction de D : la cible genre-e varie avec la configuration sociale, elle n'est pas
  une constante de l'espece.
- **Couverture des liens de sources : 1 517/2 118 (71,6 %) - POSTE CLOS le 2026-11-13.** État final :
  la campagne est terminee, non par epuisement mais parce que les entrees restantes sont hors de
  portee d'un agent. Repartition mesuree des 601 entrees sans lien : ~150 articles savants a DOI
  (rendement 3 a 6 par passe), ~80 pages institutionnelles ouvertes (2 a 4), et ~370 entrees
  inatteignables (presse derriere Cloudflare ou 406, ouvrages absents des catalogues, entrees qui ne
  designent pas un document unique). **Reprendre plus tard ainsi** : `node
  scripts/audit-blog-source-links.mjs` pour le classement, `node scripts/list-unlinked-sources.mjs
  <slug>` pour une note, puis chercher l'adresse (ne jamais la deviner), vérifier le titre servi,
  valider les DOI par Crossref. Le registre humain compte 35 entrees, dont une vingtaine de 403
  deliberes : c'est la que se trouve le gain restant, et il exige un navigateur humain. au 2026-11-13, et le **denominateur a
  été corrige** : l'outil decoupait le pied de sources sur le point median nu, ce qui cassait
  l'ecriture inclusive (« residant·e·s » -> `residant`, `e`, `s`) et comptait ces fragments comme des
  entrees sans lien. Six fragments fantomes disparaissent (2 124 -> 2 118) : le taux reel etait plus
  haut que le chiffre annonce pendant toute la campagne. Module pur `scripts/lib/source-entries.mjs`
  (separateur ` · ` avec espaces), branche sur l'audit ET sur `list-unlinked-sources.mjs`, teste
  (6 cas, dont la regression de l'inclusif). **Poste sature par ailleurs** : quatre passes
  consecutives ont rendu 8, 4, 6 puis 3 liens, puis 2 par passe ; les entrees restantes sont de la
  presse protegee, des documents institutionnels non catalogues, des ouvrages hors catalogue (Uther,
  Dundes, Gorz, Fanon) et des titres a corriger avant d'etre lies.
- **Liens sortants 403** (16 URL identifiees, adresses canoniques trouvees mais non
  ouvrables : NYT, hekint, UNCTAD, ScienceDirect, Europe PMC, JSTOR, EPI, AUSTLII,
  Bloomsbury, Columbia, UNESCO) : registre dedie
  `docs/technical/blog-source-links-human-review.md`, avec la procedure d'ajout en
  trois commandes. **Revue humaine obligatoire** : l'agent ne peut pas confirmer
  ces pages, et la constitution interdit d'ecrire un lien non ouvert.

## Reste à faire : lecture audio (2026-11-09)

État de la voix neuronale locale (NF-AUDIO-002) et du lecteur, pour reprendre sans
relire le fil.

**Fait** : annulation d'un telechargement, liste de voix issue d'une seule fonction testee (`voiceOptionsFor`), echec
de synthese annonce au lieu d'etre saute en silence, voix Piper en WebAssembly (93 Mo telecharges une fois, caches), echelle
système -> locale -> système, retour automatique de la voix après redemarrage, cache
audio persistant des morceaux entendus, liste de voix qui suit le moteur, deux
timbres français avec un telechargement par voix choisie, signets locaux par note,
date de publication lue en UTC (l'erreur d'hydratation React #418 venait de la).

**Reste ouvert**

1. ~~Annulation d'un telechargement de voix~~ : **fait** (9 novembre 2026) — bouton
   « Annuler » pendant le telechargement, `abort()` sur la requete et sur la boucle de
   flux, cache laisse vide, offre de retour sans message d'erreur. Garde :
   `tests/unit/neural-voice-fetch.test.ts` et une mesure en navigateur (reponse
   retardee de 20 s).
2. **Porter la voix neuronale dans VoxForge** : **Pocket est fait** (moteur local,
   telechargement sur consentement, lecture hors ligne vérifiée). Reste l'extension :
   un service worker MV3 ne peut pas heberger le moteur (mesure), l'hote doit etre un
   document hors ecran (Chromium seul) ou une page d'extension (portable). Le
   catalogue de voix est desormais synchronise dans les deux sens (`voiceOptionsFor`,
   `heardQuality` cote NFW).
3. ~~Controle de la progression par phrase~~ : **refuse après analyse**. Decouper plus
   fin pour le backend local changerait le nombre de morceaux, or l'index de morceau
   EST l'unite de stockage de la position memorisee et des signets : un decoupage qui
   depend du moteur desynchroniserait les deux a chaque bascule.

**Refuse, avec la raison ecrite** : lecture continue hors page (autre produit),
export MP3/M4B (le stockage que NF-AUDIO-001 a ecarte), decoupage dependant du moteur
(il desynchroniserait la position memorisee et les signets).

## Pièges connus

- **Trois verifications avant chaque build (2026-10-28).** Sur chaque brouillon
  français neuf : `grep -c "americain"` (garde NF-LANG-002), comptage des
  tirets cadratins U+2014 (`python3 -c "print(open(p).read().count('—'))"`),
  et presence des trois blocs exiges (Approfondir, Pour aller plus loin, lien de
  simulateur). Ces trois controles prennent dix secondes et evitent chacun un
  cycle build/check complet.
- **Ne pas repeter la même URL sous deux libelles dans une entree (2026-10-28).**
  La garde anti-double-lien de `check-blog-content.mjs` refuse une URL repetee :
  ecrire « l'aide juridictionnelle (X) et l'aide juridique (X) » est bloque. Le
  contrôle se fait aussi en amont, a la relecture du pied de sources.
- **Ne pas ecrire de lien d'une note vers elle-meme (2026-10-28).** Dans le bloc
  d'approfondissement de `propriete-intellectuelle-enclos-savoir`, le texte a
  renvoye vers `/blog/propriete-intellectuelle-enclos-savoir`, c'est-a-dire vers
  la note en cours de redaction. Vérifier que chaque lien interne porte sur une
  AUTRE note.
- **`américain` revient dans le brouillon (classe d'echec recurrente).** Deux notes
  de suite (2026-10-28) ont été refusees par la garde NF-LANG-002 pour avoir ecrit
  « le mecanisme americain », « l'exemple fondateur est americain » : la garde
  attrape la faute avant compilation, mais le tic est de redaction, pas de garde.
  Prevention pratique : `grep -c "americain" <note>.md` **avant** le build, sur
  chaque brouillon français neuf.
- **Un code 200 ne prouve pas qu'on a la bonne page (2026-10-28).** L'adresse
  `news.un.org/en/story/2025/04/1162006`, vivante et de bonne forme, s'est revelee
  etre un article sur l'Ukraine et non sur Haiti : le recit cherche etait le
  `1162406`. Regle : **ouvrir et lire le titre** de la page avant d'ecrire le lien,
  jamais se fier au code HTTP. Un `202` (digitallibrary.un.org) ou un `403`
  signifient « non verifiable par l'agent », donc **pas de lien** : registre humain.
- **Ne jamais supposer un nom de route (2026-10-28).** J'ai ecrit `/simulateur`
  comme lien de simulateur : cette route n'existe pas, seules `/simulateur-federal`,
  `/simulateur-municipal`, `/simulateur-electoral`, `/simulateur-redistribution-*`
  existent. La garde des liens internes l'a bloque avant compilation. Vérifier une
  route **avant** de l'ecrire (`grep -rho "/simulateur[a-z0-9-]*" app lib`).
- **Marqueurs de gras imbriques lors d'une correction de mot.** Remplacer
  `La fallacy de McNamara** :` par `Le **sophisme de McNamara** :` laisse deux
  `**` ouvrants (`**Le **sophisme`) : la garde de contenu signale « unmatched bold
  marker ». Sur une correction d'un seul mot a l'interieur d'un gras, vérifier la
  ligne entiere après édition.
- **Libelles de blocs exiges, au mot pres.** La parite FR/EN cherche `**Go deeper`
  (et non `**Going deeper`) et `**Further reading` face a `**Pour aller plus
  loin`. L'audit strict exige en outre, pour une categorie politique : un bloc de
  profondeur (`**Approfondir` / `**Go deeper`), un lien de glossaire
  (`/glossaire#...`) et un lien de simulateur (`/simulateur...`). Ecrire ces trois
  elements des la première version evite un cycle build/check.
- **Archive.org : le champ `creator` peut contenir des objets**, pas seulement des
  chaines. Le resolveur plantait (`normalize(undefined)`) jusqu'a ce que le
  traitement soit rendu toleré (coercition dans `normalize`, filtrage des auteurs
  non-chaines). **Defaut trouve en executant**, invisible a la relecture.
- **L'indicateur de couverture ne compte que les entrees des notes FRANCAISES.**
  Poser des liens uniquement cote EN ameliore la parite sans deplacer le chiffre :
  viser le FR d'abord, l'EN dans le même lot pour la parite.
- **`docs/technical/encoding-reference.md` appartient a une session tierce** :
  jamais dans une liste de chemins de commit (le fichier apparait en `M` sans que
  ce soit notre travail).

- **`lib/blog-posts.generated.ts`** embarque le corps des notes : le commiter
  avec chaque édition de contenu. La CI le détecte (garde de fraîcheur dans
  `check-blog-content.mjs`), mais commiter le lot sans lui fait échouer la CI.
- Ne pas toucher `docs/technical/encoding-reference.md` (session tierce).
- Le motif d'audit anti-impérialiste est lexical : « coloniale » ne matche pas,
  « colonisation » oui. Vérifier que le marqueur visé apparaît littéralement.
- Les bornes de l'audit de posture sont Unicode depuis le 2026-10-19
  (`(?<![\p{L}\p{N}])…(?![\p{L}\p{N}])`, drapeau `u`). Avant, `\b` (ASCII)
  rendait morts les mots-clés à lettre accentuée en début ou en fin de mot
  (« propriété », « salarié », « souveraineté », « Éthiopie »). Ne pas
  réintroduire `\b` dans ces motifs.
- **Changements de mode fantômes (2026-10-21)** : une session concurrente a passé
  des centaines de fichiers en 100755. `git status --porcelain | awk '{print $2}'`
  renvoie alors **tous** ces chemins, et `nf-commit` les stage : le commit
  n'embarque plus que des `mode change 100644 => 100755`, sans contenu. Détection :
  `git diff --summary | grep -c 'mode change'` avant de commiter. Prévention :
  `git config core.fileMode false` dans le dépôt. **Piège jumeau, même jour** :
  construire la liste de chemins par `awk '$1=="M"'` rate les fichiers dont le
  statut est `MM` (staged **et** modifié), notamment `lib/blog-posts.generated.ts`
  après un `build:blog` rejoué : le commit part alors sans le fichier généré et la
  garde de fraîcheur de la CI échoue. Toujours extraire les chemins par
  `git status --porcelain | cut -c4-`, jamais par un test d'égalité sur le premier
  champ.
- **Garde de push désormais installée aussi dans nfw** : `.githooks/pre-push` et
  `scripts/nf-push-guard.sh`. Autoriser avec `bash ../scripts/nf-authorize-push.sh
  -m "<raison>"` exécuté **depuis nfw** (écrit le jeton de nfw, journalisé dans
  `.git/nf-push-audit.log`). Une autorisation = un push.

## État des fronts au 2026-11-29

- **Élections** : les positionnements sont corrigés. Le Bloc québécois est un parti
  **souverainiste de centre**, pas un parti de gauche ; le PQ est **centre
  souverainiste** ; le PLC est **centre**. L'article
  `ni-gauche-ni-droite-centre-position-pouvoir` (ordre 269, FR+EN) décrit le centre
  comme position de pouvoir, avec la nuance du centre de défense et du centre de
  gestion. Le guide des partielles ne mentionne plus le Bloc dans le paragraphe sur
  la gauche.
- **Style** : 192 micro-conclusions au blogue, 183 dans les textes littéraires.
  Cliquets : `check-blog-micro.mjs`, `check-fiction-micro.mjs`. Les cas restants
  sont surtout des effets de rythme ou des phrases informationnelles ; le rendement
  d'une passe supplémentaire est faible.
- **Velvet** : lint à **0** après exclusion de `.vercel` (les 166 erreurs étaient
  des artefacts de build). `/auth/login` est à 900/900. `/explore` redirige vers
  `/auth/login` sans session : la mesure exige un compte de test et un
  `storageState`, et `.env.local` n'a pas de service role pour créer le compte.
- **`souche`** : P3-04 (WebM) et P6-01 (CSP) sont faits. P6-04 (licence) et P6-05
  (Tauri) attendent une décision humaine.

## État des fronts au 2026-11-30

Le RAF éditorial reste **clos** (`blog-requested-articles.md` : aucun article en
attente, registre de recherche à zéro). Ce qui a avancé aujourd'hui n'est pas du
contenu mais deux interfaces du laboratoire et de la carte.

- **Cartographie, vue galaxie** : l'export PNG/JPEG lit désormais le canvas WebGL
  de la scène (`preserveDrawingBuffer`, `capture()` exposé par `Graph3D`) au lieu de
  redessiner la disposition. Avant, l'image exportée ignorait rotations et
  profondeur : le libellé du bouton contredisait le fichier. Garde :
  `e2e/cartographie.spec.ts` (PNG en vue galaxie, téléchargement attendu).
- **Laboratoire d'évolution** : trois mécanismes du moteur étaient inaccessibles
  depuis l'interface, donc invérifiables à l'œil : dominance de l'hétérozygote,
  carte de liaison avec taux de recombinaison, épistasis entre deux locus. Ils sont
  exposés, chacun avec son infobulle, plus un nuage de points qui croise deux
  variables de l'historique (titre composé par l'i18n, plus de « vs » en dur, et
  nuage visible par défaut : sinon les listes X et Y n'auraient aucun effet visible).
- **Vérification** : `tsc --noEmit`, `eslint`, 484 tests unitaires, 20 cas
  Playwright (chromium) sur `souche` et `cartographie`, `check-souche-drift` (copie
  conforme au manifeste), puis `pnpm build` par le hook de commit. Commits
  `2c91c91` et `7f989ea`.

### Ce qui reste ouvert après cette passe

| Poste | Raison de l'état |
| --- | --- |
| Crosstabs des firmes (Leger, Pallas, CROP, Nanos) | **humaine** : pages rendues en JavaScript ou en 403, chiffres dans des PDF ; un chiffre ne se publie que lu dans le PDF source (`blog-raf-browser-tasks.md` §3) |
| 35 liens en 403 éditoriaux | **humaine** : l'agent ne peut pas confirmer ces pages sans navigateur (`blog-source-links-human-review.md`) |
| 266 liens Open Library non vérifiés | **bloquée** : adresse IP refusée par Archive.org après environ 450 requêtes |
| Commits VoxForge non poussés | **attente** : un push n'a lieu que sur demande expresse (NF-GIT-004) |
| P6-04 (licence) et P6-05 (Tauri) de `souche` | **décision** humaine |

### Passe du soir : les étapes restantes du laboratoire et de la carte

La liste « Prochaines étapes » de `docs/technical/visualisation-3d.md` avait cinq
entrées. Quatre sont closes, une est close par une mesure :

- **Mécanismes exposés** : le bloc replié « Mécanismes avancés » porte maintenant
  dominance, dérive et oscillation de l'optimum (amplitude, période), espace en
  grille (colonnes, portée, colonne-barrière), liaison et épistasis. Le piège
  évité : `advancedFrom` lit le preset courant, sinon quatre presets (mouvant,
  espace, spéciation, liaison) auraient perdu leur mécanisme au premier clic sur
  « Appliquer ».
- **Export de la scène 3D** : la carte exporte le canvas WebGL (fait le matin), et
  le laboratoire a désormais son bouton « Image PNG », avec le message « Image
  enregistrée » (NF-UX-FEEDBACK). `downloadBlob` et `dataUrlToBlob` vivent dans
  `lib/download.ts`, partagés par les deux surfaces.
- **Nuage de points** : les deux axes se choisissent dans deux listes.
- **Chunk 3D** : imports ciblés de drei partout (les deux scènes) ; mesure après
  build : **7,96 Mo brut, 2,69 Mo gzip**, contre 8,0 Mo et 2,82 Mo gzip.
- **Web Worker** : **refusé par la mesure, pas par principe**. 0,65 ms par pas à
  300 individus, 4,19 ms en régime de cline, 14,23 ms au pire cas autorisé par le
  formulaire (12 x 600). Le seuil est écrit dans le document : un worker le jour
  où un pas dépasse 16 ms.

Vérification : `tsc`, `eslint`, 484 tests unitaires, 21 cas Playwright chromium
(souche + cartographie), `next build`, puis le hook de commit.

## Décisions de direction du 2026-11-30 (soir)

Quatre arbitrages ont été rendus, et trois sont déjà appliqués.

| Décision | État |
| --- | --- |
| Licence **copyleft** | **fait** : AGPL-3.0-or-later dans `nebula-forge-web` et `souche`, page `/code` qui offre la source (section 13), `CHANGELOG`, garde `licence-copyleft.test.ts`. Reste : publier un miroir public et mettre l'adresse dans `/code` |
| **PWA** plutôt que Tauri ou Electron | **fait** pour NFW : service worker (réseau d'abord pour les navigations, même origine seulement), icônes 192 et 512, portée, enregistrement refusé en développement. Reste : la coquille Vite de `souche` (P6-06) |
| Les **limites** ne doivent pas empêcher les fonctionnalités | **fait** pour le laboratoire : dezoom agrégé par sous-population, zoom sur une sous-population, échantillon déterministe borné à 2 000 blobs, avancée de 10 générations, et une notice qui dit toujours ce qui est dessiné |
| **Cartographie** : relier par les quatre chemins, accessibilité par les deux premiers, étiquettes (effacement en dernier recours, survol, trait de rappel, mesure) | **planifié**, critères écrits dans `docs/technical/chantiers-cartographie-2026-11-30.md` et suivis dans `docs/action-plan.md` |

Vérification de la passe : `tsc`, `eslint`, **497 tests unitaires**, 10 cas
Playwright sur `/souche`, `check-souche-drift` (24 fichiers, 6/6 en autotest),
`check-action-plan`, puis `next build` par le hook de commit.

## Miroirs publics et offre de source (2026-11-30, nuit)

- `nebula-forge-web` et `souche` sont publiés sur **GitHub et GitLab**, les quatre
  adresses répondent **200 sans authentification**, et les deux dépôts sont à jour.
- La page `/code` porte les liens, le courriel reste le second recours, et
  `tests/unit/licence-copyleft.test.ts` garde les adresses.
- **Correction d'une affirmation fausse de la même journée** : les jetons GitHub et
  GitLab n'étaient pas morts. Trois 401 successifs venaient de la sonde (`.env` de
  la racine sans jeton, noms de variables supposés, extraction au quoting cassé).
  Le résolveur unique est désormais `scripts/nf-mirror-status.mjs`, avec autotest
  4/4 et sortie sans jamais afficher un secret ; la cause et la leçon sont écrites
  dans `docs/technical/mirrors.md`.
- Créer un dépôt **ne se fait pas par SSH** : GitLab accepte un push-to-create,
  GitHub non. C'est ce qui a bloqué `souche` jusqu'à l'appel `POST /user/repos`.

## Passe du 2026-11-30 (soir, suite) : les deux RAF techniques restants

- **Velvet Galaxy** : le plafond du visualiseur dit maintenant ce qu'il cache.
  Quatre comptages exacts sans lignes, ordre déterministe avant chaque `.limit()`,
  et « Entrées affichées N / M » sous le curseur avec un message nommé quand la
  limite coupe. Décision pure testée (`lib/network/display-cap.ts`, 4 cas).
- **`souche`** : P6-06 est clos. La coquille Vite a son manifeste, ses icônes 192
  et 512 (SVG source, donc net à toute taille), son service worker (réseau d'abord
  pour les navigations, même origine seulement) et son enregistrement en
  production uniquement. Garde : `tests/pwa-shell.test.ts` (4 cas).
- Miroirs publics repoussés et vérifiés après chaque commit :
  `node scripts/nf-mirror-status.mjs --check` code **0**, quatre adresses en
  HTTP 200, aucune CI.

Reste ouvert : le **Web Worker** du laboratoire (seuil écrit : au-delà de 16 ms par
pas, mesuré à 14,23 ms au pire cas), les crosstabs des firmes et les liens en 403
(humaine), les liens Open Library (bloquée par l'IP).

## Passe du 2026-12-01 : la suite de conformite entre dans la garde de derive

Le regime de parite est complet et **mecanique** :

- la suite de conformite (11 cas, reference versionnee) est **copiee** comme le
  moteur (`check-souche-drift.mjs`, liste `COPIED`), donc les deux cotes comparent
  leurs resultats a la meme reference et une edition locale du corpus est refusee ;
- le `runner.ts` importe `../engine`, qui resout correctement dans
  `lib/souche/conformance` comme dans `souche/src/conformance` : **aucune
  divergence n'est nécessaire**, la copie est identique octet pour octet ;
- manifeste : **27 fichiers** (24 du moteur, plus `cases.json`, `golden.json`,
  `runner.ts`) ; garde `OK`, autotest **10/10** ;
- `scripts/nf-check-souche-parity.mjs` reste en place pour comparer les references
  quand la source est absente du poste (autotest 4/4).

Il ne reste donc que deux familles de RAF : ce qui attend un **franchissement de
seuil mesure** (Web Worker ; WASM SIMD et WebGPU, conditionnes par la conformite)
et ce qui attend une **personne** (crosstabs des firmes, 17 liens en 403, liens
Open Library bloques par l'IP).
