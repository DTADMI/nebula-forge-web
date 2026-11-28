# Articles demandés et comparatifs politiques (RAF blog)

**Propriétaire** : Nebula Forge Web · **Dernière mise à jour** : 2026-10-11

## Statut des comparatifs par niveau électoral

Les articles par niveau existent déjà, mais ils sont **courts** et ne couvrent pas
tout ce qui est demandé.

| Niveau | Note existante | Comble-t-elle la demande ? |
| --- | --- | --- |
| Fédéral 2025 | `elections-federales-2025-programmes-partis-impacts` | **enrichi** le 2026-10-06 : échiquier référencé, proximités, résultats/représentation (sièges, % voix, participation), électorat (âge, région, diplôme/immigration, transferts de voix, avec limites), profils des chefs |
| Provincial 2026 | `elections-provinciales-2026-programmes-partis-impacts` | **enrichi** le 2026-10-06 : échiquier référencé, proximités, électorat (Nanos, avec limites), profils des dirigeant·e·s, représentation réelle, bilan CAQ, « la gauche profite à tous » |
| Municipal Montréal 2025 | `elections-municipales-montreal-2025-programmes` + `-scrutin` | **enrichi** le 2026-10-06 : échiquier municipal, proximités, résultat réel (mairie + conseil), électorat (participation, clivage est/ouest, avec limites), profils |
| Municipal Montréal 2021 | `elections-municipales-montreal-2021-programmes` | **enrichi** le 2026-10-06 puis le 2026-10-11 : échiquier, résultat (Plante 52 %, Projet 37/65), participation, électorat (avec limites), **proximités entre partis**, **représentativité** (Holness 7,23 % sans siège), profils |
| Québec 2026 climat/Premières Nations | `elections-quebec-2026-climat-premieres-nations` | Thématique, pas comparatif complet |

### Enrichissement à faire (par niveau)

Pour chaque note de niveau : spectre politique **référencé** (liens), scores et
**pourcentage de représentativité actuel**, promesses vs **actions concrètes**
(votes, amendements), impacts sur le bien-être, le pouvoir d'achat, l'accès,
l'écologie, les transports, les loyers et les communs, **connexions et proximité
entre partis**, et une **étude sourcée des électorats** (classe sociale, âge et
autres facteurs), puis la démonstration que **la gauche bien implémentée profite
au plus grand monde**. Connexion aux simulateurs.

## Refonte éditoriale (lot 3) : clos le 2026-10-06

La passe de profondeur et de maillage sur l'ensemble du blog est **terminée** :

- **108 notes** publiées (FR + EN), **106 notes FR** contrôlées par les garde-fous ;
- **0** note sans bloc `> **Approfondir**` ; **0** note sans bloc `> **Pour aller plus loin**` ; **0** note sans sources ;
- **2 nouvelles notes** ajoutées à cette passe : `cheque-education-marchandisation-communs-ecole` et `pouvoirs-prives-ville-entreprise-cheque-repas` ;
- **garde-fou** ajouté à `scripts/check-blog-content.mjs` : échec sur des titres H2 dupliqués (section EN dupliquée détectée et corrigée le 2026-10-06) ;
- **faits non vérifiés** suivis dans `docs/technical/blog-verification-backlog.md` (règle NF-BLOG-007).

## Nouveaux articles demandés

| # | Sujet | Slug | Statut |
| --- | --- | --- | --- |
| 1 | Pensée essentialisante / xénophobe, et le miroir des IA hostiles | `pensee-essentialisante-xenophobie-ia` | **écrit** (essentialisme, soft-power, miroir IA ; profondeur et maillage ajoutés) |
| 2 | Non-existence biologique du concept de race, soft-power et découverte de sa « couleur » | `race-non-existence-biologique-construction-sociale` | **existait** ; angles manquants ajoutés (catégorie floue « noir », soft-power états-unien, découverte en voyage) |
| 3 | La minorité bruyante en ligne façonne le monde (et les IA) | `minorite-bruyante-en-ligne-ia` | **écrit** (profondeur et maillage ajoutés) |
| 4 | Réhabiliter le « je ne sais pas encore » et le puzzle du savoir | `rehabiliter-ne-pas-savoir` | **écrit** (profondeur et maillage ajoutés) |
| 5 | L'absurdité du PIB | `pib-absurdite-indicateur-croissance-bien-etre` | **existait** ; angles manquants ajoutés (pouvoir d'achat, santé du pays) |
| 6 | Biais de fixation, de statu quo, d'ancrage et coûts irrécupérables | `biais-fixation-statu-quo-couts-irrecuperables` | fait |
| 7 | Comparatif « et si QS avait gagné ? » | uniquement dans `pq-au-pouvoir-consequences-probables-quebec` | fait (ne concerne que cette note) |
| 8 | Mouvement pro-therapie et injonction individualisante : tendances sectaires, formatage neoliberal, analogie Octobre Rose/Movember | `therapie-injonction-individualisante-neoliberalisme` | **ecrit** 2026-10-13 (FR+EN, 23 sources, posture materialiste/decoloniale, empathie sur les apports reels de la therapie, nuance auto-soin non neoliberal, ancrage RAMQ Quebec) |
| 9 | Absurdite de calculer le rendement du proprietaire au lieu d'encadrer les loyers ; tour du monde/historique des solutions ; Montreal/Quebec/Canada | `encadrement-loyers-rendement-proprietaire-solutions-monde` | **ecrit** 2026-10-13 (FR+EN, critere du revenu net du Reglement TAL, IPP France, Vienne, Singapour, Espagne 2023, Pays-Bas, Suede, Uruguay FUCVAM, taxe vacance Quebec, 50 000 logements QS) |
| 10 | Astuces sournoises/perverses du neoliberalisme (effets systemiques, pas complot) ; division du travail, racialisation, endettement, mythe du merite, rarefe fabriquee, crises ; solutions socialistes/communistes (Vienne, Mondragon, Porto Alegre, Kerala, Rojava) avec echecs | `neoliberalisme-diviser-regner-astuces-systemiques-solutions` | **ecrit** 2026-10-13 (FR+EN, inspire de la video Blast « Comment diviser pour mieux regner ? », 26 sources dont Marx, Lazzarato, Klein, Case & Deaton, OCDE, Porto Alegre erode) |
| 11 | Hygiene du savoir : secrets de recherche (HPMOR ch. 20, Quirrell) vs democratisation ; contexte politique de la bombe, concentration du pouvoir, hazards informationnels (Bostrom), DURC/H5N1 ; proposition de 6 principes + idees concretes | `hygiene-du-savoir-secrets-recherche-democratisation` | **ecrit** 2026-10-13 (FR+EN, passage HPMOR cite du texte complet via yt-dlp/pdftotext, OSTI 12-18 mois, plan Baruch, NPT/AIEA, Atoms for Peace, open science) |
| 12 | Rent-to-own : critiquer la location-vente prédatrice (logement et biens) ; defaut >50%, inclusion predatrice, histoire (tallymen, Provident), dette coloniale, alternatives cooperatives | `rent-to-own-location-vente-predation-credit-alternatives` | **ecrit** 2026-10-13 (FR+EN, sources verifiees) |
| 13 | Black capitalism : critique (Washington/NNBL, Nixon OMBE 1969, Black Manifesto, Tulsa, Frazier, Robinson), alternatives cooperatives (FSC, Ujamaa, Rodney), analogies culturelles | `black-capitalism-critique-capitalisme-racial-cooperatives` | **ecrit** 2026-10-13 (FR+EN, sources verifiees) |
| 14 | Identite/personnalite comme continuite des experiences et de la memoire : indices (soi relationnel, inertie du sommeil, Alzheimer/Clive Wearing), navire de Thesee, verdict elargi, extension IA (persona drift, contexte borne, regles post-entrainement) | `identite-personnalite-continuite-memoire-thesee-ia` | **ecrit** 2026-10-13 (FR+EN, sources verifiees) |
| 15 | Barbier/coiffeur comme lieu therapeutique : base documentee (PsychoHairapy, ancres de quartier), critique honnete (ce n'est pas une therapie, risque de substitution, mais entraide auto-organisee, preuve mince) | `therapie-injonction-individualisante-neoliberalisme` (section ajoutee) | **ecrit** 2026-10-13 (FR+EN, sources verifiees) |
| 16 | Ascendance of a Bookworm : critique gauchiste de l'isekai (le merite du repas, guilde, noblesse, adoption, « qui ne travaille pas ne mange pas » : 2 Thess 3:10, Lenine, workhouses ; contre-exemples : communs, ayni/minka, yui, entraide) | `ascendance-bookworm-critique-isekai-capitalisme` | **ecrit** 2026-10-13 (FR+EN, sources verifiees) |
| 17 | Le prix de la communaute : vulnerabilite et inconvenient (dilemme du herisson : Schopenhauer, Freud, Evangelion ; Oldenburg, Jacobs, Putnam, Tronto, Freire ; nuances : juste distance, cote sombre de la Gemeinschaft, cout inegal, capital social ferme ; contre-argument : l'inconvenient comme travail non paye) | `prix-communaute-vulnerabilite-inconvenient-dilemme-herisson` | **ecrit** 2026-10-14 (FR+EN, sources verifiees) |
| 18 | Rassembler, eduquer puis organiser / eduquer, agiter, organiser : analyse et critique des essoufflements et echecs des mouvements de gauche, et tentatives de resolution | `rassembler-eduquer-organiser-echecs-mouvements-gauche` | **ecrit** 2026-10-19 (FR+EN, ordre 158 : trois moments et leurs echecs, cinq mecanismes, six mouvements qui ont tenu - Ambedkar, MST, Cochabamba, Zapatistes, Front commun 1972, Commune - , cout des variantes autoritaires, regles synthetiques ; sources verifiees : Ambedkar 1942, Freire, Lenine, Tufekci, McAlevey, INCITE!, Chen & Gorski, Luxemburg) |
| 19 | Autisme à l'écran : du savant au personnage (Rain Man, The Good Doctor, Music, Atypical, Abed) | `autisme-ecran-du-savant-au-personnage` | **écrit** 2026-11-26 (FR+EN, ordre 225 : quatre âges, typologie en cinq rôles, casting, études 2024 et 2026, cas Woo, grille ; sources vérifiées : Kanner 1943, Asperger 1944, Treffert, Goffman 1963, Geeke-Franz 2022, SAGE 2023, JADD 2026, Autism 2024, ASAN) |
| 20 | La vengeance comme moteur : shōnen, manhwa, et ce que le coût révèle | `vengeance-moteur-recits-shonen-manhwa` | **planifié** (issu de la même note ; Girard, Nietzsche, Vinland Saga, L'Attaque des Titans ; développer la réception et le marché) |
| 21 | L'exception comme idéologie : power fantasy, mérite et plateformes | `exception-ideologie-power-fantasy-merite` | **planifié** (issu de la même note ; néolibéralisme, Naver/Kakao, Solo Leveling ; développer l'économie de la sérialité) |
| 22 | Data, Spock, HAL : l'émotion dans Star Trek et la définition de la personne | `star-trek-emotion-data-spock-personne` | **planifié** (issu de la même note ; « The Measure of a Man », la puce d'émotion, Lal) |
| 23 | La Bataille du Chili, de Patricio Guzmán : analyse détaillée | `bataille-du-chili-guzman-documentaire` | **écrit** 2026-11-26 (FR+EN, ordre 226 : trois parties, méthode, pouvoir populaire, critiques, fabrication, Jorge Müller, restauration 2K, grille ; sources vérifiées : Icarus Films, NYT 2023, Village Voice 2023, Senses of Cinema, Kael) |
| 24 | Gauches africaines : indépendance, socialisme et désillusion (Afrique occidentale, centrale, orientale, australe) | `gauches-africaines-independance-socialisme` | **écrit** 2026-11-26 (FR+EN, ordre 227 : trois socialismes africains, quatre sous-régions, femmes et terre, coopératives, causes de l'échec, ce qui reste ; sources : Nyerere/Arusha, Senghor, Nkrumah, COSATU, Sankara) |
| 25 | Gauches océaniennes : travaillisme, coutume et dénucléarisation | `gauches-oceaniennes-travaillisme-coutume` | **écrit** 2026-11-26 (FR+EN, ordre 228 : travaillisme australien et néo-zélandais, socialisme mélanésien, Kanaky, Polynésie, Rarotonga, Micronésie, droits autochtones ; sources : Lini, Persée, Maclellan) |
| 26 | Gauches latino-américaines : les cycles (révolution, populisme, marée rose, reflux) | `gauches-latinoamericaines-cycles` | **écrit** 2026-11-26 (FR+EN, ordre 229 : trois traditions, quatre cycles, reflux, nouvelle vague, extractivisme, grille ; sources : Galeano, Cardoso/Faletto, O'Donnell, Levitsky/Roberts, Svampa) |
| 27 | Gauches d'Asie du Sud (Inde, Pakistan, Bangladesh, Sri Lanka, Népal) | `gauches-asie-du-sud` | **planifié** (lot 3 ; Kerala déjà traité dans la note canadienne, à ne pas répéter) |
| 28 | Gauches d'Asie du Sud-Est (Vietnam, Indonésie, Philippines, Birmanie, Cambodge, Thaïlande) | `gauches-asie-du-sud-est` | **planifié** (lot 3) |
| 29 | Gauches d'Asie de l'Est (Chine, Japon, Corées, Taïwan) | `gauches-asie-de-l-est` | **planifié** (lot 4) |
| 30 | Gauches de l'Arctique : peuples, coopératives et autonomie | `gauches-arctique-peuples-cooperatives` | **écrit** 2026-11-26 (FR+EN, ordre 230 : ICC, Conseil arctique, Arctic Co-ops 1972, Nunavut 1999, Groenland 2009, Sámi, Russie, climat ; sources : ICC, site Arctic Co-ops, Cooperative Cultural Heritage) |
| 31 | Gauche congolaise (RDC) : Lumumba, Mobutu et le collectivisme d'en bas | `gauche-congolaise-lumumba-mobutu` | **écrit** 2026-11-26 (FR+EN, ordre 231 ; sources : De Witte, Nzongola-Ntalaja, LUCHA) |
| 32 | Gauche camerounaise : UPC, guerre oubliée et njangi | `gauche-camerounaise-upc-independance` | **écrit** 2026-11-26 (FR+EN, ordre 232 ; sources : Joseph, Mbembe, Terretta) |
| 33 | Gauche burkinabè : Sankara, révolution et groupements Naam | `gauche-burkinabe-sankara-revolution` | **écrit** 2026-11-26 (FR+EN, ordre 233 ; sources : Jaffré, Englebert, FNGN) |
| 34 | Gauche ivoirienne : RDA, miracle et guerre | `gauche-ivoirienne-rda-gbagbo` | **écrit** 2026-11-26 (FR+EN, ordre 234 ; sources : Loucou, Banégas, Plateforme cacao) |
| 35 | Gauches d'Asie du Sud (Inde, Pakistan, Bangladesh, Sri Lanka, Népal) | `gauches-asie-du-sud` | **écrit** 2026-11-26 (FR+EN, ordre 235 : Nehru, Kerala, Naxalbari, Bhutto, Mujib, LSSP, maoïstes népalais, caste, microcrédit ; sources : Guha, Frankel, Kearney) |
| 36 | Gauches d'Asie du Sud-Est (Vietnam, Laos, Cambodge, Indonésie, Philippines, Birmanie, Thaïlande, Malaisie) | `gauches-asie-du-sud-est` | **écrit** 2026-11-26 (FR+EN, ordre 236 : PCV, Khmers rouges, PKI 1965, NPA, voie birmane, tableau comparatif ; sources : Kiernan, Roosa, Bello) |
| 37 | Gauches d'Afrique de l'Ouest par pays (Sénégal, Ghana, Guinée, Mali, Nigeria) | `gauches-afrique-de-l-ouest-pays` | **planifié** (à différencier de la note régionale 227 : angle État-providence et syndicats) |
| 38 | Gauches d'Afrique orientale et australe par pays (Tanzanie, Kenya, Zambie, Zimbabwe, Mozambique, Angola, Afrique du Sud) | `gauches-afrique-orientale-australe-pays` | **planifié** |
| 39 | Gauches d'Asie de l'Est (Chine, Japon, Corées, Taïwan) | `gauches-asie-de-l-est` | **écrit** 2026-11-26 (FR+EN, ordre 237 : PCC, commune populaire, Deng, PCJ et syndicat d'entreprise, juche/minjung, KMT/DPP, tableau comparatif ; sources : Yang Jisheng, Dikötter, Vogel, Cumings) |
| 40 | Note-hub : Atlas des gauches et des collectivismes, mode d'emploi | `atlas-gauches-collectivismes-monde` | **écrit** 2026-11-26 (FR+EN, ordre 238 : grille commune, trois formes de collectivisme, quatre familles, tableau des régions, mode de lecture, absences déclarées) |
| 41 | Guide de vote : partielles fédérales du 7 décembre 2026, partis et circonscriptions | `guide-vote-partielles-federales-decembre-2026` | **écrit** 2026-11-26, corrigé deux fois (FR+EN, ordre 239 : trois circonscriptions et leurs électorats, six partis sur cinq critères, tableau, candidat·e·s et grille, **recommandation explicite du NPD** avec ce qu'on y ajouterait et corrigerait, **vote pour ses idées et non vote utile**, limites ; sources : Élections Canada, votes du 45e Parlement, plateformes) |
| 42 | Voter pour ses idées plutôt que le vote utile : arguments, objections, méthode | `voter-pour-ses-idees-pas-vote-utile` | **écrit** 2026-11-26 (FR+EN, ordre 240 : vote expressif Brennan/Lomasky, auto-réalisation par les sondages, Duverger et ses critiques, défaut des institutions, idées minoritaires devenues majoritaires, contre-arguments, coût réel, proportionnelle ; sources : Brennan/Lomasky 1993, Duverger 1951, Cox 1997, Lazarsfeld 1944, Noelle-Neumann 1974, Lijphart 1999) |
| 43 | Notre programme en détail : multi-partis, ce qu'on reprend, rejette, ajoute | `programme-detail-multi-partis` | **écrit** 2026-11-26 (FR+EN, ordre 241 : critères, LFI 2027 (1069 mesures, SMIC 1700, retraite 60), Mamdani NYC 2025 (gel des loyers, bus, garderies), Sumar 2023 (temps de travail, taxe), programmes canadiens, historique, programme par niveau, financement, désaccords ; lié depuis les 6 notes élections) |
| 35 | Gauches d'Afrique de l'Ouest (Sénégal, Ghana, Guinée, Mali, Nigeria) | `gauches-afrique-de-l-ouest` | **planifié** (lot pays suivant) |
| 36 | Gauches d'Afrique orientale et australe (Tanzanie, Kenya, Zambie, Zimbabwe, Mozambique, Angola, Afrique du Sud) | `gauches-afrique-orientale-australe` | **planifié** |

Note : le comparatif QS/PQ ne s'applique **qu'à la note sur la victoire du PQ**, pas à la série des comparatifs par niveau.

## Méthode et limites

- **Où trouver les données** (électorats croisés par revenu/classe/genre, votes et amendements) : `docs/technical/political-data-sources.md`.
- Un bloc **« Dépouillement : votes et amendements »** a été ajouté aux quatre comparatifs par niveau (source officielle + exemples vérifiés : loi 21 73-35, loi 96 78-29, loi 15, C-64, règlement 20-20-20). Le tableau exhaustif vote par vote reste un **chantier**, et il est **bloque sur une tache navigateur**. Tentative automatisee du 2026-10-11 : le collecteur Playwright se lance (`collect-quebec-votes.mjs`) mais le registre de l'Assemblee nationale renvoie des **documents** (journaux des debats, feuilletons, depots), pas les scrutins ; le modele d'URL `/registre-des-votes/{id}/index.html` renvoie 404. Il faut identifier le bon filtre ou l'identifiant reel en mode **headed** (voir `docs/technical/blog-raf-browser-tasks.md`). Les votes **federaux** sont, eux, complets et branches.
- Sources externes vérifiées (`price-and-market-claims`, NF-RIGOR-002).
- Les pourcentages d'électorats et les profils de membres ne sont publiés que si
  une source fiable les fournit ; sinon, on l'écrit explicitement.
- Les articles politiques distinguent **promesse**, **action** et **impact**, et
  signalent l'incertitude.

## Lot du 2026-10-08 : articles demandes (lois et societe)

Demande utilisateur groupee autour des **propositions de loi** et de la
**societe**. Aucun brouillon n'existait : le pipeline de pre-redaction locale est
desactive depuis la correction de l'incident de gel (opt-in, defaut off), donc le
sidecar ne pre-redige plus. Les articles sont ecrits directement, sources
primaires citees.

| # | Sujet | Slug | Statut |
| --- | --- | --- | --- |
| 1 | Stop Killing Games, preservation des jeux, propositions de lois | `stop-killing-games-jeux-video-preservation-lois` | ✅ ecrit (FR+EN) |
| 2 | Prescription acquisitive / usucapion / adverse possession | `prescription-acquisitive-usucapion-adverse-possession-lois` | ✅ ecrit (FR+EN) |
| 3 | Feminicides racistes, intersections genre/race, lois | `feminicides-racistes-intersections-lois-justice` | ✅ ecrit (FR+EN) |
| 4 | Systeme educatif, homeschooling, gratuite, bourses, programmes vs besoins + lois | `ecole-gratuite-bourses-programmes-besoins-societe` | ✅ ecrit (FR+EN) |
| 5 | Cout de la non-gestion des problemes sociaux (liste et exemples) | `cout-non-gestion-problemes-sociaux` | ✅ ecrit (FR+EN) |
| 6 | Du culte des ancetres au culte de divinites (cranes, agence, heros, neutralite morale) | `ancetres-divinites-cranes-agence-heros-neutralite-morale` | ✅ ecrit (FR+EN) |
| 7 | Arrogance et hubris du recit historique euro-centre | `recit-euro-centre-alexandre-vaincus-histoire` | ✅ ecrit (FR+EN) |
| 8 | L'histoire humaine est faite de migrations | `histoire-humaine-migrations-mythe-immobilite` | ✅ ecrit (FR+EN) |
| 9 | Ajout a l'article sur la penurie manufacturee : le ressentiment dans les files | `penurie-fabriquee-neoliberalisme-impuissance-apprise` | ✅ fait (section ajoutee, FR+EN) |
| 10 | Rituels d'apaisement et de desamorcage sociaux (middle management, greves) | `rituels-apaisement-desamorcage-social-middle-management-greves` | ✅ ecrit (FR+EN) |
| 11 | Community land trust / fiducie fonciere communautaire | `community-land-trust-fiducie-fonciere-communautaire-logement` | ✅ ecrit (FR+EN) |
| 12 | Libraries of Things (bibliotheques d'objets) | `libraries-of-things-bibliotheques-objets-partage-propriete` | ✅ ecrit (FR+EN) |
| 13 | La bibliotheque comme modele economique (acces vs propriete, economie-bibliotheque) | `bibliotheque-modele-economique-communs-acces-partage` | ✅ ecrit (FR+EN) |
| 14 | La resignation face aux "inevitables" (analogie de la tempete, KKC) | `resignation-systeme-catastrophe-naturelle-inevitable` | ✅ ecrit (FR+EN) |
| 15 | Couts, charges, taxes, investissements : la manipulation neoliberale des termes | `couts-charges-taxes-investissements-vocabulaire-neoliberalisme` | ✅ ecrit (FR+EN) |
| 16 | Les modes de scrutin, celui du Quebec et son impact sur les elections | `modes-scrutin-quebec-impact-elections-reforme` | ✅ ecrit (FR+EN) |

Regle de redaction appliquee : frontmatter NFW complet, bloc `Approfondir`, bloc
`Pour aller plus loin`, sources primaires, parite FR/EN, et lien simulateur pour
les categories de politique. Verification : `pnpm check:blog` (garde-fou complet).
| 17 | Programme de recommandations Montreal / Quebec / Canada, interieur et exterieur | `programme-recommande-montreal-quebec-canada-interieur-exterieur` | ✅ ecrit (FR+EN) |
| 18 | Analyse comparee des programmes de gauche existants ou passes | `programmes-gauche-comparaison-ce-quon-peut-reprendre` | ✅ ecrit (FR+EN) |
| 19 | Analyse de La Breche / PaduTeam (media-organisation) | `la-breche-paduteam-media-organisation-analyse-critique` | ✅ ecrit (FR+EN) |

## Lot du 2026-10-10 : esclavage moderne, traite et surexploitation

Demande utilisateur : articles sur l'esclavage, la traite humaine et la
surexploitation au 21e siecle en France, au Canada et aux Etats-Unis, sous tous
les angles (histoire, consentement factice / contrainte a consentir, tranches
d'age, genres, titres de sejour, fausses promesses, resignation, manque d'espoir,
racisme banal, racisme de faible attente, causes systemiques, depossession de la
maternite, liens au neoliberalisme, au colonialisme et a l'imperialisme,
secteurs y compris insoupconnes, acteurs de la lutte, incompetence du
legislateur, solutions).

| # | Sujet | Slug | Statut |
| --- | --- | --- | --- |
| 1 | Panorama : traite, travail force et surexploitation au 21e siecle (France, Canada, Etats-Unis) | `esclavage-moderne-traite-surexploitation-21e-siecle` | ✅ ecrit (FR+EN), integre l'entretien Alizee Delpierre (ELUCID, 2026) et son livre *Comme des esclaves* |
| 2 | Le piege du statut : titres de sejour, permis fermes, fausses promesses, resignation et manque d'espoir | `piege-statut-migrant-permis-fermes-titres-sejour` | ✅ ecrit (FR+EN), permis fermes Canada, OQTF France, H-2A Etats-Unis, kafala, « production legale de l'illegalite » (De Genova) |
| 3 | Depossession de la maternite et exploitation juvenile intrafamiliale | `depossession-maternite-exploitation-juvenile-care` | ✅ ecrit (FR+EN), chaînes globales du care (Hochschild/Parreñas), OIT C189, cas Canada |
| 4 | Racisme banal et racisme de faible attente dans l'exploitation | `racisme-faible-attente-exploitation-invisibilite-victimes` | ✅ ecrit (FR+EN), racisme ordinaire (Essed), capitalisme racial (Robinson), victime idéale (Christie), couverture médiatique (Sommers/Ifill) |
| 5 | L'incompetence du legislateur et les solutions qui marchent (permis ouverts, cloison, diligence, responsabilite dirigee par les travailleurs) | `lois-traite-esclavage-moderne-inefficacite-solutions` | ✅ ecrit (FR+EN), Canada S-211, TVPA/UFLPA, CSDDD/Omnibus, cas Bresil (fiscalisation mobile, liste sale) |

Note : la note 1 couvre deja chacun de ces angles en sections ; les notes 2, 3, 4
et 5 sont ecrites parce qu'elles ouvrent des angles absents du reste du corpus.
Le lot du 2026-10-10 (esclavage moderne) est donc **complet** : panorama + statut +
maternite + racisme + lois et solutions.

## Lot du 2026-10-11 : héros méconnus

Demande utilisateur : un article sur les « héros méconnus » (unsung heroes).
Angle retenu : l'oubli comme sélection politique (qui la mémoire retient, qui
elle efface, et pourquoi), plutôt qu'une galerie de destins.

| # | Sujet | Slug | Statut |
| --- | --- | --- | --- |
| 1 | Héros méconnus : oubli, mémoire et pouvoir (Sendler, Sugihara, Wu, Stevens, Tharpe, guerre des femmes igbo, Haïti) | `heros-meconnus-oubli-pouvoir-reconnaissance` | ✅ ecrit (FR+EN) |

## État au 2026-10-11

- **Refonte de profondeur (lots 1 et 2) : terminée.** 0 note « à travailler », 0 note « partielle » ; 125 notes `complet`, 13 exemptées (sujet grave). Suivi : `blog-refonte-tracker.md`.
## Lot du 2026-10-16 : règles du jeu et contrat social

Demande utilisateur : deux notes de fond. (1) Pourquoi on percoit l'ordre social
comme une nature fixe plutot que comme un jeu dont les regles ont un auteur et
peuvent etre reecrites (racines, causes, consequences, solutions). (2) Le contrat
social, sa brutalisation et ses atteintes : impots, ISF, heritage et succession,
CSG/CSGU, logement et immobilier, communs, impot de solidarite nationale,
expropriation, nationalisation.

| # | Sujet | Slug | Statut |
| --- | --- | --- | --- |
| 1 | Les regles du jeu : naturalisation de l'ordre social, reification, justification du systeme, TINA, plurivers, pouvoir constituant | `regles-du-jeu-ordre-social-naturalise-mondes-possibles` | ✅ ecrit (FR+EN, 22 sources primaires : Marx, Lukacs, Hobsbawm et Ranger, Anderson, Barthes, Polanyi, Jost et Banaji, Fisher, Ramonet, Forum social mondial 2001, Escobar, Ostrom) |
| 2 | Le contrat social brutalise : impots, ISF, heritage, CSG/CSGU, logement, communs, ISN 1945, expropriation, nationalisation | `contrat-social-brutalisation-atteintes-fiscalite-communs` | ✅ ecrit (FR+EN, sources primaires : ordonnance 45-1820, Senat ISF/IFI, service-public CDHR 2025, Legifrance CSG L136-1, INA 1990, Chambre des notaires du Quebec, canada.ca et pm.gc.ca gains en capital, Hydro-Quebec 1963, Ostrom) |

Passe d'ampleur (2026-10-16) : les deux notes incluent un tableau comparatif du
registre **mondial et historique** des tentatives collectivistes, avec leurs
echecs (subak balinais, ayni et minka andins, waqf, communs medievaux,
kibbutz, ejido, autogestion yougoslave, Porto Alegre, Kerala, Mondragon, Rojava,
Cooperation Jackson, Cleveland/Preston, FUCVAM, rachats communautaires
ecossais, conseils communaux venezueliens ; echecs coercitifs : Holodomor,
Grande Famine, villagisation forcee).

Connexions simulateur : `/simulateur-electoral` (note 1) et `/simulator` (note 2 :
impot sur la fortune, CSGU, fiscalite successorale, nationalisation des services).
Verification : `pnpm build:blog && pnpm check:blog` (garde-fou complet, 149 notes),
`pnpm typecheck`, `pnpm lint`, `node scripts/audit-blog-standards.mjs`.

## Etat au 2026-10-16

- **Votes provinciaux (Quebec) : clos.** Le registre de l'Assemblee nationale est collecte automatiquement (`scripts/political-data/collect-quebec-votes.mjs`, page-method `RegistreDesVotes.aspx/Rechercher`, pagination 1000) : **2 336 divisions** des sessions 43-3 a 42-1, publiees dans `docs/technical/political-data-quebec-votes.md` (+ JSON) et citees dans le comparatif provincial FR/EN.
- **Votes municipaux (Montreal) : pointeur documente** (`docs/technical/political-data-montreal-proces-verbaux.md`) - les votes du conseil sont souvent a main levee, la source utile est le proces-verbal, accessible via le repertoire officiel.
- **Federal : fait et branche** (`political-data-federal-votes-45.md`, `political-data-federal-votes-44-c64.md`).
- **RAF blog : clos pour les lots anterieurs.** Le lot du 2026-10-16 (regles du jeu, contrat social) est ecrit et verifie ; aucun article demande en attente.

## RAF consolidé au 2026-11-26

**Passe d'ampleur : 24 notes FR+EN** (ordre 213 à 244), toutes vérifiées par
`pnpm build:blog && pnpm check:blog`, `audit-blog-standards --strict`,
`audit-blog-fr-en-parity --fail`, `audit-blog-topic-overlap --fail`,
`tsc --noEmit` et `pnpm build`.

### Écrit dans cette passe

| Sujet | Slug | Ordre |
| --- | --- | --- |
| Partielles du 7 décembre : bilan du centre | `partielles-decembre-2026-centre-cout-gauche-scenarios` | 213 |
| Le bon sens comme sens dominant | `bon-sens-sens-dominant-anti-progressisme` | 223 |
| Raison et émotion dans les tropes de fiction | `raison-emotion-tropes-fiction` | 224 |
| L'autisme à l'écran | `autisme-ecran-du-savant-au-personnage` | 225 |
| La Bataille du Chili (Guzmán) | `bataille-du-chili-guzman-documentaire` | 226 |
| Gauches africaines | `gauches-africaines-independance-socialisme` | 227 |
| Gauches océaniennes | `gauches-oceaniennes-travaillisme-coutume` | 228 |
| Gauches latino-américaines | `gauches-latinoamericaines-cycles` | 229 |
| Gauches de l'Arctique | `gauches-arctique-peuples-cooperatives` | 230 |
| Gauche congolaise | `gauche-congolaise-lumumba-mobutu` | 231 |
| Gauche camerounaise | `gauche-camerounaise-upc-independance` | 232 |
| Gauche burkinabè | `gauche-burkinabe-sankara-revolution` | 233 |
| Gauche ivoirienne | `gauche-ivoirienne-rda-gbagbo` | 234 |
| Gauches d'Asie du Sud | `gauches-asie-du-sud` | 235 |
| Gauches d'Asie du Sud-Est | `gauches-asie-du-sud-est` | 236 |
| Gauches d'Asie de l'Est | `gauches-asie-de-l-est` | 237 |
| Atlas des gauches (hub) | `atlas-gauches-collectivismes-monde` | 238 |
| Guide de vote des partielles | `guide-vote-partielles-federales-decembre-2026` | 239 |
| Voter pour ses idées, pas le vote utile | `voter-pour-ses-idees-pas-vote-utile` | 240 |
| Programme détaillé multi-partis | `programme-detail-multi-partis` | 241 |
| Problème des sondages | `probleme-sondages-elections` | 242 |
| Catalogue des vices de sondage | `catalogue-vices-sondages` | 243 |
| Gauches d'Afrique de l'Ouest par pays | `gauches-afrique-de-l-ouest-pays` | 244 |
| Gauches d'Afrique orientale et australe | `gauches-afrique-orientale-australe-pays` | 245 |

### Reste à écrire (planifié, non bloquant)

| Sujet | Slug | Priorité | Note |
| --- | --- | --- | --- |
| Data, Spock, HAL : l'émotion dans Star Trek | `star-trek-emotion-data-spock-personne` | basse | écrit (FR+EN, ordre 252) |
| Gauches d'Afrique de l'Ouest par pays (Sénégal, Ghana, Guinée, Mali, Nigeria) | `gauches-afrique-de-l-ouest-pays` | moyenne | écrit (FR+EN, ordre 244) |
| Gauches d'Afrique orientale et australe par pays | `gauches-afrique-orientale-australe-pays` | moyenne | écrit (FR+EN, ordre 245) |
| Gauches d'Afrique centrale par pays | `gauches-afrique-centrale-pays` | moyenne | écrit (FR+EN, ordre 253) |
| Asie centrale et Caucase | `gauches-asie-centrale-caucase` | basse | écrit (FR+EN, ordre 248) |
| Moyen-Orient et Afrique du Nord | `gauches-moyen-orient-afrique-du-nord` | basse | écrit (FR+EN, ordre 249) |
| Caraïbes | `gauches-caraibes` | basse | écrit (FR+EN, ordre 250) |
| Europe | `gauches-europe-familles-crise` | basse | écrit (FR+EN, ordre 251), panorama en quatre familles |
| Vengeance et manhwa (shōnen) | `vengeance-moteur-recits-shonen-manhwa` | moyenne | écrit (FR+EN, ordre 246) |
| L'exception comme idéologie (power fantasy, mérite) | `exception-elu-power-fantasy-etat-exception` | moyenne | écrit (FR+EN, ordre 247) |
| L'industrie du sondage : propriété, clients, conflits | `industrie-sondage-propriete-clients-conflits` | basse | écrit (FR+EN, ordre 254) |

### Sujets traqués ailleurs

- **Recherche** : `docs/technical/research-ledger.json` — **0 entrée en attente**
  au 2026-11-26 ; toutes les requêtes bloquées (429, 403, 404) ont été reprises
  et résolues avec une source.
- **Vérification** : `docs/technical/blog-verification-backlog.md` — **0 entrée
  en attente** ; passe de vérification à réactualiser avec les sources de cette
  série (LFI 2027, Mamdani 2025, Sumar 2023, Pollbuster, Metallic Metals Act,
  push poll 2000).
- **Horizon** : `scripts/horizon-baseline.json` — les notes de cette passe sont
  couvertes par une formule d'ouverture explicite, aucune exemption ajoutée.
- **Make-up éditorial** : `docs/technical/blog-style-backlog.md` (généré), une
  seule note signalée pour ouvertures mécaniques, hors de cette passe.

### Approfondissement du 2026-11-26 (sondages)

La note `probleme-sondages-elections` est passée de 13 à 17 sections. Trois
problèmes ont été ajoutés, avec études et exemples :

- **Le marché du sondage** : répondants professionnels (Porter et al., 2019),
  fraude et faux profils (Konstan et al. : 11 % de réponses frauduleuses en
  2005, NORC 2026), ampleur du problème (Kantar : 38 % de données écartées en
  moyenne, un client a retourné 70 %).
- **Le mensonge du répondant** : sur-déclaration de participation, désirabilité
  sociale, shy Tory et effet Bradley, vote caché.
- **Le biais de sélection et l'électorat** : couverture des panels (Gideon,
  2012), non-réponse (1936 et 2016, Morris 2026), filtre des électeurs probables
  (plus de 5 points, AAPOR 2021), adéquation des catégories de pondération.

Sources ouvertes et citées : Porter et al. 2019, Konstan et al. (NORC),
Kantar, AAPOR 2023 et 2021, Gideon 2012, Morris 2026, Metallic Metals Act,
Bishop 1980, ABC News 2016. Aucune entrée en attente au registre de
vérification.

### Catalogue des vices (2026-11-26)

La note `catalogue-vices-sondages` (ordre 243, FR+EN) rassemble **29 vices** en
six familles (question, répondant, échantillon, marché, médias, interprétation),
chacun avec un mécanisme, un exemple documenté et un signal d'alerte, plus un
tableau récapitulatif. Sources : Schuman et Presser, Krosnick, Tourangeau,
Bishop, Groves et Lyberg, AAPOR 2013/2021/2023, Callegaro et al., Gideon,
Porter et al., Konstan et al., Kantar, Morris, Literary Digest 1936,
Bradley/Wilder, Asher, Lavrakas et Traugott, Atkeson et Alvarez.

Elle est liée depuis `probleme-sondages-elections` (section « Pour aller plus
loin ») et depuis le glossaire. Vérifiée par `check:blog`,
`audit-blog-standards --strict`, parité FR/EN, liens, horizon, vérification.

### Afrique de l'Ouest (2026-11-26)

La note `gauches-afrique-de-l-ouest-pays` (ordre 244, FR+EN) couvre le Sénégal,
le Ghana, la Guinée, le Mali et le Nigeria, avec un tableau comparatif de neuf
pays (les quatre autres : Bénin, Togo, Sierra Leone, Liberia). Elle est liée
depuis l'atlas, la note régionale africaine et la note burkinabè.

Sources : Nkrumah 1963, Senghor 1961, Awolowo 1947, Morgenthau 1964, Zolberg
1966, Cooper 2002, Davidson 1992, Young 1994, Falola 2008, van de Walle 2001,
Britannica, Wikipédia, AP News (rupture Faye-Sonko, 2026), Freedom House.

Section close : tous les sujets de cette passe sont écrits.

### Afrique orientale et australe (2026-11-26)

La note `gauches-afrique-orientale-australe-pays` (ordre 245, FR+EN) couvre la
Tanzanie, le Kenya, la Zambie, le Zimbabwe, le Mozambique, l'Angola et l'Afrique
du Sud, avec un tableau de dix pays (Ouganda, Éthiopie, Madagascar en plus).
Elle est liée depuis l'atlas, la note régionale africaine et la note ouest-africaine.

Sources : Nyerere 1967 et 1968, Kaunda 1962, Machel 1979, Neto 1979, Mandela
1994, Young 1994, Cooper 2002, Davidson 1992, Chabal 1992, Bratton et van de
Walle 1997, Britannica, Wikipédia, O'Malley Archives, Review of African
Political Economy.

Section close : tous les sujets de cette passe sont écrits.

### État Afrique centrale (2026-11-26)

Déjà écrit : la section « Afrique centrale » de la note régionale
`gauches-africaines-independance-socialisme`, la note `gauche-congolaise-lumumba-mobutu`
(RDC) et la note `gauche-camerounaise-upc-independance` (Cameroun).

**Manquant** : une note par pays pour le Gabon, le Tchad, la RCA, la Guinée
équatoriale, São Tomé-et-Principe et le Congo-Brazzaville. Ajoutée au RAF sous
`gauches-afrique-centrale-pays`.

### Organisation des sondages (2026-11-26)

Le catalogue `catalogue-vices-sondages` a une nouvelle famille, « Les vices de
l'organisation » (8 fiches) : propriété de l'institut, conflit conseil-mesure,
commanditaire politique, média propriétaire, baromètre sponsorisé, porte
tournante, marché public, transparence et ses limites. Le tableau passe à 37
vices, et `probleme-sondages-elections` précise ce que la régulation ne couvre
pas (propriété, clients, rémunération, sondages non publiés).

Sources : loi française du 19 juillet 1977 et Commission des sondages, Loi
électorale du Canada (art. 326-327), AAPOR Transparency Initiative, Ipsos
(actionnaires), YouGov (actionnaires), Kantar (WPP à Bain Capital en 2019),
ESOMAR/ICC.

Une note plus longue sur l'industrie du sondage est ajoutée au RAF
(`industrie-sondage-propriete-clients-conflits`, priorité basse).

### Enquête Bon Pote (2026-11-26)

La vidéo « La vérité derrière les sondages » (Bon Pote, 2026, 14 min) a été
visionnée et sa transcription lue. Elle est citée comme source journalistique
dans `catalogue-vices-sondages` (propriété CSA/Havas/Vivendi et
OpinionWay/LVMH, liste du JDD, cadrage Ifop Pays de la Loire, 200 sondages sous
fausse identité de Luc Bronner) et dans `probleme-sondages-elections`.

**À confirmer à la source primaire** avant toute reprise hors attribution :
structure de propriété de CSA et d'OpinionWay (rapports annuels Havas/Vivendi
et LVMH), rôle de Damien Philippot, chiffres Médiamétrie (21 % et 41,4 %),
série « depuis 1995 » sur les sondages à un an, et les 84 % du sondage
CNews/JDD/Europe 1 du 16 octobre 2026. Tant que ce n'est pas fait, les
affirmations restent attribuées à l'enquête.

### Vengeance et shōnen/manhwa (2026-11-26)

`vengeance-moteur-recits-shonen-manhwa` (ordre 246, FR+EN) analyse cinq
œuvres (*Naruto*, *Hunter x Hunter*, *Vinland Saga*, *L'Attaque des Titans*,
*Solo Leveling*) sous l'angle du **coût** de la vengeance, avec Girard,
Nietzsche, Nussbaum, Minow, Arendt et Levi. Elle est liée à
`proliferation-recits-vengeance-art-tissu-social` (le marché) et à
`raison-emotion-tropes-fiction` (la structure), sans recouvrement au-dessus du
seuil.

Section close : tous les sujets de cette passe sont écrits.

### L'élu et l'exception (2026-11-26)

`exception-elu-power-fantasy-etat-exception` (ordre 247, FR+EN) traite la
figure de l'élu comme une théorie politique de l'exception : Schmitt (1922),
Agamben (2003), Weber (charisme), et cinq œuvres (*Dune*, *Harry Potter*,
*Matrix*, *Solo Leveling*, *Le Seigneur des anneaux*). Elle est liée à
`meritocratie-reproduction-elites` et
`mythe-genie-creation-collective-merite-responsabilite` sans recouvrement
au-dessus du seuil.

Section close : tous les sujets de cette passe sont écrits.

### Asie centrale et Caucase (2026-11-26)

`gauches-asie-centrale-caucase` (ordre 248, FR+EN) couvre neuf pays :
Kazakhstan, Ouzbékistan, Kirghizistan, Tadjikistan, Turkménistan, Azerbaïdjan,
Géorgie, Arménie, Mongolie. Angle : le parti-État héritier du PC, la rente comme
substitut de la gauche, la rue (Janaozen 2011, révolutions kirghizes, roses,
de velours). Liens vers l'atlas et les notes Asie du Sud et Asie de l'Est.

Sources : Olcott, Luong, Radnitz, Heathershaw, Cornell, Jones, Suny, Lefteast,
Wikipédia, Britannica, Journal of Democracy.

Section close : tous les sujets de cette passe sont écrits.

### Moyen-Orient et Afrique du Nord (2026-11-26)

`gauches-moyen-orient-afrique-du-nord` (ordre 249, FR+EN) couvre l'Égypte,
l'Algérie, la Syrie et l'Irak (Baas), la Libye, la Tunisie, le Maroc, l'Iran et
la Turquie, avec un tableau de neuf pays. Angle : nationalisme avant la classe,
État comme instrument, rente comme piège, liberté comme angle mort.

Sources : Batatu 1978, Hinnebusch 2001, Waterbury 1983, Roberts 2003,
Vandewalle 2006, Perkins 2004, Abrahamian 1982, Ahmad 1993, Wikipédia,
Algeria Confluences.

Section close : tous les sujets de cette passe sont écrits.

### Caraïbes (2026-11-26)

`gauches-caraibes` (ordre 250, FR+EN) couvre Cuba, Haïti, la Jamaïque, la
Grenade, Trinité-et-Tobago, la Guyane, Porto Rico et la France d'outre-mer
(Martinique, Guadeloupe, Césaire). Angle : souveraineté avant la classe,
dépendance extérieure, taille, division ethnique.

Sources : Gott 2004, Thomas 2010, Lundahl 2011, Huber et Stephens 1986,
Heine 1990, Maingot 1994, Hintzen 1989, Césaire 1950, Wikipédia, Marxists
Internet Archive, Cambridge University Press.

Section close : tous les sujets de cette passe sont écrits.

### Europe (2026-11-26)

`gauches-europe-familles-crise` (ordre 251, FR+EN) traite les quatre familles
(social-démocratie nordique, travaillisme britannique, gauche radicale,
post-communisme est-européen, plus l'Europe du Sud) et la crise de 2008, avec un
tableau de cinq familles. Sources : Esping-Andersen 1990, Berman 2006, Sassoon
1996, Judt 2005, Mair 2013, March 2011, Pop-Eleches 2009, Wikipédia, Britannica.

L'atlas régional est désormais complet : Afrique (Ouest, Centre partiel, Est et
Australe), Asie (Sud, Sud-Est, Est, Centrale et Caucase), Océanie, Arctique,
Amérique latine, Moyen-Orient, Caraïbes, Europe.

Section close : tous les sujets de cette passe sont écrits.

### Data, Spock, HAL (2026-11-26)

`star-trek-emotion-data-spock-personne` (ordre 252, FR+EN) traite la personne
dans *Star Trek* et *2001* : Spock (émotion réprimée), Data (personne sans
émotion), Lal (émotion et mort), HAL (peur sans personne). Thèse : la personne
se reconnaît dans la **capacité de refuser**, pas dans la présence d'émotion.
Sources : Turing 1950, Searle 1980, Damasio 1994, Nussbaum 2001, Arendt 1958,
Descartes 1637, Kubrick et Clarke 1968, *TNG* « The Measure of a Man » (1989) et
« The Offspring » (1990).

Section close : tous les sujets de cette passe sont écrits.

### Afrique centrale (2026-11-26)

`gauches-afrique-centrale-pays` (ordre 253, FR+EN) couvre le Gabon, le Tchad,
la RCA, la Guinée équatoriale, São Tomé-et-Principe et le Congo-Brazzaville,
avec un tableau de six pays. La RDC (note 231) et le Cameroun (note 232) sont
renvoyés à leurs notes.

Sources : Bayart 1989, Chabal et Daloz 1999, Yates 1996, Decalo 1997, Smith
2003, Faes et Smith 2000, Wikipédia, Universalis.

Le RAF éditorial est clos.

### Industrie du sondage (2026-11-26)

`industrie-sondage-propriete-clients-conflits` (ordre 254, FR+EN) traite la
chaîne de production du sondage : propriété (CSA/Havas/Bolloré,
OpinionWay/LVMH, Ifop, Ipsos, Kantar), clients (partis, État, entreprises,
médias), conflit conseil-mesure, cas du *JDD*, transparence et angles morts
(loi 1977, Commission des sondages, Loi électorale du Canada, AAPOR).

Faits corrigés après vérification : Havas n'est plus une filiale de Vivendi
depuis la scission de décembre 2024 (société cotée séparée, contrôlée par
Bolloré) ; OpinionWay a été acquis en 2022 par Les Échos-Le Parisien (LVMH).
Le catalogue `catalogue-vices-sondages` a été mis à jour en conséquence.

**RAF éditorial clos.** Reste seulement le suivi des registres.

### Sondages synthétiques (2026-11-26)

`sondages-synthetiques-ia-opinion` (ordre 255, FR+EN) traite le *silicon
sampling* (Argyle et al. 2023) : promesse, conditionnement, fidélité
algorithmique, limites (représentativité, causalité, stabilité), risques
(sondage-maquette, circularité, disparition du répondant), vide normatif.

Sources : Argyle et al. 2023 (Political Analysis, arXiv), AAPOR, ESOMAR/ICC,
loi 1977, Asher 2016, Bon Pote 2026.

Le registre de recherche a été remis à zéro : l'entrée Kimura 1983 (ISBN
978-0-521-23109-1) a été résolue. **Aucun article en attente, aucune recherche
à reprendre.**


### Sujets notés, planifiés (2026-11-28)

| Sujet | Slug | Priorité | Angle |
| --- | --- | --- | --- |
| Vote électronique et confiance | `vote-electronique-confiance` | basse | machines à voter, audits, risque, expériences comparées |
| Référendums et démocratie directe | `referendums-democratie-directe` | basse | initiative citoyenne, seuils, campagnes, effets |
| Mesurer l'opinion sur les réseaux sociaux | `opinion-en-ligne-reseaux-sociaux` | basse | plateformes, biais, API fermées, sondages en ligne |

### Impérialisme et colonialisme modernes (2026-11-28)

`empire-par-la-regle-strategies-modernes-imperialisme-colonialisme` (ordre 258, FR+EN)
est l'article-mère d'une série. Il propose une grammaire en six familles (guerre par le
droit, criminalisation de la contestation, asphyxie des organisations, épuisement
procédural, contrainte économique, administration de la terre et des données), des études
de cas sur quatre continents, ce que les études mesurent, les critiques de la critique et
le droit comme résistance.

**La série, planifiée** :

| Volet | Slug | Priorité | Angle |
| --- | --- | --- | --- |
| Criminaliser la rue | `criminaliser-la-rue-lois-anti-protestation` | haute | Royaume-Uni, France, Australie, Canada, Inde, Philippines |
| Asphyxier les organisations | `asphyxier-organisations-lois-agents-etrangers` | haute | FARA, FCRA, Russie, Géorgie, Nicaragua, Égypte, Hongrie, Chine |
| Épuiser par la procédure | `epuiser-procedure-slapp-secret-etat` | moyenne | SLAPP, secret d'État, délais, frais, directive UE 2024/1069 |
| La contrainte économique | `contrainte-economique-sanctions-isds-dette` | moyenne | sanctions, extraterritorialité, ISDS, FMI, dette, TRIPS |
| La terre, l'eau, le vivant | `terre-eau-vivant-accaparement-vert` | moyenne | land grabbing, green grabbing, conservation forteresse, 30x30 |
| Les données et l'IA | `donnees-ia-colonialisme-numerique` | moyenne | data colonialism, cloud, plateformes, censure privée |
| Le droit comme résistance | `droit-comme-resistance-mobilisation-juridique` | moyenne | McCann, TWAIL, cause lawyering, contre-lawfare |

Chaque volet doit partir de ses sources primaires (textes de loi, décisions, rapports
d'enquête) et non de l'article-mère.

### Conventions citoyennes et tirage au sort (2026-11-26)

`conventions-citoyennes-tirage-au-sort` (ordre 256, FR+EN) traite le tirage au
sort comme institution (Athènes, Florence), la délibération (Fishkin, Fung), le
cas irlandais (2016-2018), les conventions françaises (climat 2019-2020, fin de
vie 2022-2023), les apports et les critiques (représentativité, mandat, pouvoir,
compétence).

Sources : Manin 1995, Fishkin 2018, Fung 2003, Landemore 2020, rapports des
conventions, Wikipédia.

Le RAF éditorial reste clos. Les sujets suivants sont notés mais non planifiés :
vote électronique et confiance, référendums et démocratie directe, mesure de
l'opinion sur les réseaux sociaux.
