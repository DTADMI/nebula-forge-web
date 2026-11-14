# Liens de sources à confirmer par un humain (403 et pages non ouvrables)

Ce fichier existe parce qu'un agent a une limite **mesurée** : certaines pages
répondent `403` (interdiction aux robots), `202` (réponse non fiable) ou
n'exposent aucune adresse stable. La constitution interdit d'écrire un lien
qu'on n'a pas **ouvert** : un code `200` ne suffit pas, encore faut-il que la
page soit celle qu'on cite.

Ces entrées du blogue restent donc **sans lien**. Pour chacune, l'adresse
canonique a été trouvée par recherche, mais son contenu n'a pas pu être
confirmé. Un humain, dans un navigateur, peut trancher en quelques minutes :
il ouvre le lien, vérifie que le titre, l'auteur et l'année correspondent à
l'entrée citée, puis ajoute le lien.

## Procédure d'ajout (une commande, aucune ambiguïté)

1. Vérifier à l'écran : titre, auteur, année de la page **correspondent** à
   l'entrée de sources.
2. Poser le lien dans le pied de sources seulement :

   ```bash
   node scripts/patch-source-footer.mjs content/blog/<note>.md \
     "<ancien texte de l'entree>" \
     "<ancien texte de l'entree> ([Nom](https://adresse))"
   ```

   Le script échoue si la chaîne n'apparaît pas exactement une fois dans le
   pied : aucun remplacement silencieux possible.
3. Régénérer l'indicateur et le fichier généré :

   ```bash
   pnpm build:blog && pnpm check:blog
   node scripts/audit-blog-source-links.mjs --write
   ```

4. Commiter le contenu **et** `lib/blog-posts.generated.ts` **et**
   `docs/technical/blog-source-links-coverage.md` dans le même commit.

## En attente de confirmation

| Note | Entrée citée | Adresse candidate (non confirmée) | Obstacle |
| --- | --- | --- | --- |
| `tunnel-accumulation-force-exploitation-legale` | *Haiti's Lost Billions*, The New York Times, 2022 | https://www.nytimes.com/interactive/2022/05/20/world/americas/enslaved-haiti-debt-timeline.html | 403 |
| `therapie-injonction-individualisante-neoliberalisme` | hekint, *Colonial psychiatry and the pathologizing of the African mind in Kenya* | https://hekint.org/2026/05/14/colonial-psychiatry-and-the-pathologizing-of-the-african-mind-in-kenya/ | 403 |
| `tunnel-accumulation-force-exploitation-legale` | CNUCED, *The Concept of Odious Debt in Public International Law* | https://digitallibrary.un.org/record/606650 | 202 |
| `tunnel-accumulation-force-exploitation-legale` | CNUCED, *The Concept of Odious Debt in Public International Law* | https://unctad.org/system/files/official-document/osgdp20074_en.pdf | 403 |
| `therapie-injonction-individualisante-neoliberalisme` | *Global mental health and its social determinants* (ScienceDirect) | https://www.sciencedirect.com/science/article/pii/S000579672300150X | 403 |
| `therapie-injonction-individualisante-neoliberalisme` | *Global mental health and its social determinants* (ScienceDirect) | https://europepmc.org/article/PMC/10896750 | 403 |
| `therapie-injonction-individualisante-neoliberalisme` | *A Capitalism That Kills* (JSTOR) | https://www.jstor.org/stable/pdf/24517645.pdf | 403 |
| `syndicalisme-histoire-mythes-strategies-gauche` | EPI, *The corporate and legal erosion of private-sector unions* | recherche sans resultat | introuvable |
| `syndicalisme-histoire-mythes-strategies-gauche` | BBC News, scrutin syndical chez Volkswagen (Tennessee), 2024 | chercheurs alternatifs seulement (CBS, AP, NPR, NYT) | source differente |
| `syndicalisme-histoire-mythes-strategies-gauche` | Archives nationales des États-Unis, *Prologue*, 1997 | https://www.archives.gov/publications/prologue/1997/spring/african-americans-labor.html | 404 |
| `simulateur-v4-redistribution-quebec-canada` | StatCan Indigenous Languages (2021) | https://www.statcan.gc.ca/en/subjects-start/indigenous-peoples | 503 |
| `simulateur-v4-redistribution-quebec-canada` | Edelman Trust Barometer (2024) | https://www.edelman.com/trust/2024/trust-barometer | 403 |
| `citoyennete-vs-nationalite-residence` | Pillai et Williams, *The Utility of Citizenship Stripping Laws* | http://www.austlii.edu.au/au/journals/MelbULawRw/2017/12.html | 403 |
| `bouddha-camarade-courants-bouddhiques-mouvements-communistes` | Madsen et Sullivan, *Economic Inequality and Morality* | https://www.bloomsbury.com/us/economic-inequality-and-morality-9781350073807/ | 403 |
| `bouddha-camarade-courants-bouddhiques-mouvements-communistes` | B. R. Ambedkar, *Buddha or Karl Marx* (texte primaire) | https://www.columbia.edu/itc/mealac/pritchett/00ambedkar/ambedkar_buddha/index.html | 403 |
| `design-pro-social-anti-extraction-retention` | Qanats d'Iran (UNESCO, *The Persian Qanat*) | https://whc.unesco.org/en/list/1506/ | 403 |

| `contrat-social-brutalisation-atteintes-fiscalite-communs` | Hunsley et Di Giulio, *Weighing the Evidence for Psychotherapy Equivalence* (note : « 2002 ») | Crossref ne rend qu'une version de 2007, *The Behavior Analyst Today*, DOI 10.1037/h0100614 | **ecart de date non tranche** - la note dit 2002 ; lier le DOI de 2007 sans changer la date serait faux, changer la date sans l'article serait devine |
| `therapie-injonction-individualisante-neoliberalisme` | Hunsley et Di Giulio, *Weighing the Evidence for Psychotherapy Equivalence* (2002) | meme DOI de 2007 | meme motif : date a trancher sur l'article |
| `medecine-brevets-vivant-colonialisme-imperialisme` | MSF, *Untangling the Web of Antiretroviral Price Reductions* | https://msfaccess.org/untangling-web-antiretroviral-price-reductions | 404 (les deux variantes d'URL testees) |
| `regles-du-jeu-ordre-social-naturalise-mondes-possibles` | Lukacs, *History and Class Consciousness* (1923) | https://www.marxists.org/archive/lukacs/works/history/ | 200 sans titre ni texte de l'oeuvre : page d'index non confirmee |
| `regles-du-jeu-ordre-social-naturalise-mondes-possibles` | Ramonet, « Un autre monde est possible », *Le Monde diplomatique*, mai 1998 | archive 1998 non retrouvee par URL | introuvable par URL directe |

## Pistes testées par l'agent le 2026-11-12, et écartées

Chaque ligne est une **voie ouverte** tentée pour contourner un 403. Toutes ont échoué, et
la raison est consignée pour qu'aucune session ne refasse le même travail en croyant
découvrir une piste.

| Entrée | Voie testée | Résultat |
| --- | --- | --- |
| Ambedkar, *Buddha or Karl Marx* | `franpritchett.com/00ambedkar/ambedkar_buddha/index.html` | `200`, mais la page est *The Buddha and His Dhamma*, **une autre œuvre** : lier serait faux |
| Ambedkar, *Buddha or Karl Marx* | `marxists.org/archive/ambedkar/index.htm` | `200`, page d'index de l'auteur ; l'essai **n'y figure pas** |
| CNUCED, *The Concept of Odious Debt* | `unctad.org/publication/concept-odious-debt-public-international-law` | `404` (adresse reconstruite, inexistante) |
| Pillai et Williams, *Citizenship Stripping Laws* | `classic.austlii.edu.au/.../2017/12.html` | `403` Cloudflare, comme la version moderne |
| *Global mental health and its social determinants* | `pmc.ncbi.nlm.nih.gov/articles/PMC10896750/` | `203` (réponse non fiable, contenu non servi) |
| *Global mental health and its social determinants* | Crossref, recherche par titre | aucun résultat correspondant au titre cité : l'entrée est probablement mal libellée et doit être **corrigée à la source** avant tout lien |
| *A Capitalism That Kills* | Crossref, recherche par titre | aucun résultat correspondant : même conclusion, l'entrée doit être vérifiée avant d'être liée |
| Hunsley et Di Giulio (2002) | Crossref par titre | seul un texte de **2007** (*The Behavior Analyst Today*, DOI 10.1037/h0100614) : la date de la note doit être tranchée sur l'article, pas par l'agent |
| MSF, *Untangling the Web* | `msfaccess.org` (deux variantes) | `404` sur les deux |

| Solnit, « Big oil coined 'carbon footprints' » (*The Guardian*, 2021) | URL directe de la chronique | `200` mais la page servie est un **« Client Challenge »** anti-robot : 200 trompeur, contenu non lisible |
| Alimenter les suivantes : toute URL de presse derrière Cloudflare | — | même signature : 200 + « Client Challenge » ou « Just a moment » |
| IRIS, *Crise du logement* (2023) | `iris-recherche.qc.ca/publications/crise-du-logement` | `404` : l'adresse reconstruite n'existe pas, le bon chemin est à trouver sur le site |
| TAL, critères de fixation de loyer | `tal.gouv.qc.ca/fr/criteres-de-fixation-de-loyer` | `404` : idem, le règlement est à retrouver par la navigation du site |
| Encyclopédie canadienne, *Housing Co-operatives* | `thecanadianencyclopedia.ca/en/article/housing-co-operatives` | `403` (protection anti-robot), contenu non servi |
| LégisQuébec, Règlement sur les critères de fixation de loyer | `legisquebec.gouv.qc.ca/fr/ShowDoc/cr/T-15.01,%20r.%202` | `403` |
| BID, *The Consequences of Educational Voucher Reform in Chile* | `publications.iadb.org/.../The-Consequences-of-Educational-Voucher-Reform-in-Chile.pdf` | `403` Cloudflare |
| EPSU, *Right2Water* | `epsu.org/article/right2water-first-ever-european-citizens-initiative-make-it` | `403` Cloudflare |
| *Time*, « OpenAI Used Kenyan Workers… » (2023) | `time.com/6247678/openai-chatgpt-kenya-workers/` | `406` (refus de servir à un client non navigateur) |
| Parti Québécois, programmes et plans de campagne (8 entrées) | `pq.org/nouvelles/7-priorites-pour-les-100-premiers-jours/` | `403` : le site du parti refuse les clients automatisés |
| Comparateur des programmes, Radio-Canada | recherche sans résultat d'adresse stable | introuvable par recherche |
| Tableau des résultats 2026, FM93 | pas d'adresse canonique identifiée | introuvable |

**Conclusion de la passe** : aucune entrée fermée. Sur ce registre, l'agent a atteint sa
limite mesurée : il ne peut ni ouvrir une page protégée, ni décider qu'une page trouvée
est la bonne quand son titre diffère. Deux entrées (`Global mental health...`, *A Capitalism
That Kills*) demandent d'abord une **correction de libellé**, pas un lien.

## Ce qui n'a PAS besoin de ce fichier

Le reste du corpus sans lien n'est pas bloqué : soit le document n'existe dans
aucun catalogue interrogeable (articles anciens sans DOI indexé, série de
presse québécoise de 2026), soit l'entrée ne désigne pas un document unique
(« analyses de l'expérience du Kansas », « études sur la mobilité »). Y poser
un lien serait une invention, pas une citation.

## Appariement automatique par DOI (2026-11-13)

Le poste « couverture des liens » se menait à la main, environ deux entrées par passe. Or une part
importante des entrées restantes sont des **articles savants sans lien** : leur adresse n'a pas besoin
d'être devinée, elle se **vérifie**. Crossref expose une recherche bibliographique ; le script
`scripts/match-source-dois.mjs` interroge l'API, compare le titre retourné au titre cité et n'accepte
un DOI que si quatre conditions tiennent :

1. **similarité d'au moins 0,95** sur les mots du titre (Jaccard, sans accents ni mots vides) ;
2. **année compatible** (écart maximal d'un an) ;
3. **préfixe d'éditeur académique connu** : un préfixe inconnu peut désigner un dépôt, une thèse ou un
   jeu de données, et le lecteur croirait à un article évalué par les pairs ;
4. **type concordant** : une entrée qui cite un livre ne peut pas recevoir le DOI d'un article de revue.

Premier passage : **40 DOI appliqués dans 37 notes**, couverture passée de 71,6 % à **73,0 %**
(1 566 sur 2 144), sans une seule adresse inventée. Deux appariements ont été refusés pour préfixe
inconnu (`10.64590`, `10.64137`) : ils restent à ouvrir à la main.

Deux pièges, consignés parce qu'ils se reproduiront :

- **Sans pause entre les requêtes, Crossref répond 429** et le script lisait « aucun résultat » :
  quatre appariements sur 301 au lieu de 42. Une limite de débit ressemblait à une absence de source.
  Le script fait désormais une pause de 220 ms et réessaie une fois.
- **Le corpus met le titre de l'article entre guillemets et la revue en italique.** Prendre le premier
  italique ramenait « Journal of Experimental Social Psychology » comme titre, donc un appariement
  impossible.

La méthode reste **vérifiante**, jamais générative : aucune adresse n'est composée, aucune n'est
proposée sur une ressemblance approximative. Les entrées qui ne passent pas restent sans lien, ce qui
est l'état honnête.

## Appariement des livres par Open Library (2026-11-13)

La veine Crossref étant épuisée sur les articles, les entrées restantes sont massivement des
**livres**. `scripts/match-source-books.mjs` interroge Open Library, mais **vérifie deux fois** : la
recherche par titre, puis la lecture de l'œuvre elle-même (`/works/OL...W.json`), dont le titre et la
date servent de confirmation.

Trois conditions, et pas une :

1. le **titre** correspond, dans la recherche et dans la lecture de l'œuvre ;
2. l'**auteur** cité figure parmi les auteurs retournés : c'est le discriminant le plus sûr quand deux
   ouvrages portent le même titre ;
3. l'entrée n'est **ni un article, ni un rapport, ni une page web**.

La troisième condition vient d'un défaut trouvé en relisant le premier lot, qui n'avait que les deux
premières : une entrée **sans guillemets** n'est pas forcément un livre. « Bartlett, *Starve the Beast*
(Independent Review, 2007) » est un article, et « Caisse des Dépôts, *Rapport du fonds d'épargne*
(2025) » un rapport annuel ; les deux avaient reçu un lien Open Library. Le premier lot a donc été
**annulé**, les règles resserrées, et le lot refait.

Lot vérifié : **43 œuvres** dans huit notes (français et anglais), couverture à **73,5 %**
(1 575 sur 2 144). Une œuvre sans date n'est acceptée que si le titre compte au moins trois mots
significatifs : sans date, un titre court peut désigner plusieurs ouvrages.

Piège technique : l'API de recherche d'Open Library **ignore le sous-titre**. Chercher « Childism:
Confronting Prejudice Against Children » ne rend rien ; « Childism » rend l'œuvre. Les titres sont donc
comparés sur leur partie principale, des deux côtés.

## Vérification en direct des liens (2026-11-13)

`scripts/check-source-links-live.mjs` vérifie que les liens du corpus **répondent encore**. Mesure du
jour sur les **249 DOI** :

| État | Nombre | Sens |
| --- | --- | --- |
| `ok` (200, 202, 3xx) | 131 | accessible |
| `protégé` (401, 403, 429) | 116 | l'éditeur bloque les robots (Elsevier, Wiley, Taylor & Francis, Cairn, Sage) |
| `mort` | 1, puis 0 après vérification | faux positif : un 500 passager |
| `muet` | 1, puis 0 après vérification | faux positif : un délai dépassé |

**Aucun lien mort.** Les deux alertes étaient des incidents transitoires, vérifiés à la main (le
premier répondait 200, le second 302). Deux enseignements en sont tirés, et tous deux sont dans le
script :

1. **Un 403 n'est pas un lien mort.** Confondre les deux ferait supprimer des liens valides, ou pire,
   faire croire à une vérification qui n'a pas eu lieu. Trois états sont distingués : `ok`, `protégé`,
   `mort`.
2. **Un 5xx ou un délai dépassé n'est pas une disparition.** Le script réessaie une fois avant de
   conclure ; sans ce réessai, il aurait fait retirer deux DOI valides.

Piège d'extraction, lui aussi corrigé : les DOI Elsevier contiennent des parenthèses
(`10.1016/0030-5073(76)90005-2`). Couper l'URL à la première parenthèse fermante fabriquait de faux
404, et un faux 404 fait supprimer un lien valide. L'extracteur respecte désormais les parenthèses
équilibrées, et l'autotest le vérifie.

## Wikipédia vérifié, Open Library bloqué (2026-11-13)

**Wikipédia : 663 liens vérifiés, 663 accessibles, aucun mort.** C'est le domaine le plus cité du
corpus (557 liens anglais et 106 français) et le plus stable.

**Open Library : vérification impossible ce jour-là.** Les 266 liens d'œuvres n'ont pas pu être testés :
après environ 450 requêtes en une session (recherches et lectures d'œuvres), le service **refuse la
connexion depuis cette adresse IP** (port 443, connexion refusée ; l'API répondait encore une heure plus
tôt). Ce n'est pas un lien mort, c'est un blocage.

Deux conséquences en ont été tirées, et elles sont appliquées :

1. **Le script s'arrête et le dit.** Le premier passage a rendu « muet » 266 fois, ce qui ressemble à un
   désastre et n'est qu'un blocage. Cinq échecs de connexion consécutifs déclenchent désormais un arrêt
   avec un message explicite et un code de sortie 2, au lieu d'un rapport faux.
2. **Une pause adaptée au domaine** (450 ms pour Open Library, 150 ms ailleurs) est en place. Elle ne
   suffit pas pour un balayage de 266 œuvres : la vérification doit se faire par petits lots espacés,
   ou depuis une autre sortie réseau. À refaire, donc, sans rien conclure sur ces 266 liens.

## Candidats à relire : DOI proche, année différente (2026-11-13)

Les 31 candidats ont été **examinés un par un** le 2026-11-13. Le tableau ci-dessous garde la trace :
il montre ce que la machine avait proposé, et ce qu'une lecture a décidé. Les liens acceptés portent la
mention `chapitre` ou `édition en ligne`, parce que le DOI pointe vers une **réédition du même texte**,
pas vers l'édition citée : le lecteur doit voir la différence.

**10 acceptés, 21 rejetés.**

| Note | Entrée citée | Année citée | DOI | Année Crossref | Décision |
| --- | --- | --- | --- | --- | --- |
| `adultisme-enfantisme-oppression-enfants-droits` | Childism: Confronting prejudice against children | 2011 | `10.1332/205316215x14291108802270` | 2015 | rejete - compte rendu du livre, pas le livre |
| `aimer-les-mechants-cynisme-redemption` | Les Bandits | 1969 | `10.3138/9781487599744-014` | 1955 | rejete - autre texte portant le meme titre |
| `amour-prix-marche-neoliberalisme-relations-intimes-echanges-economiques` | Cold Intimacies: The Making of Emotional Capitalism | 2007 | `10.1016/j.emospa.2008.09.003` | 2009 | rejete - compte rendu du livre, pas le livre |
| `amour-prix-marche-neoliberalisme-relations-intimes-echanges-economiques` | Contradictions of Capital and Care | 2016 | `10.4324/9781003407027-23` | 2026 | accepte (chapitre) |
| `angles-morts-liberalisme-colonial-imperialisme` | Point Four Program | 1949 | `10.4135/9781608717613.n702` | 2012 | rejete - notice d'encyclopedie, pas la source |
| `biais-fixation-statu-quo-couts-irrecuperables` | Judgment under uncertainty: Heuristics and biases | 1974 | `10.1017/cbo9780511809477.002` | 1982 | accepte (chapitre) |
| `bien-banal-bonne-action-contenu-recit-humanite-mauvaise` | MEAN WORLD SYNDROME | 1970 | `10.12987/9780300271324-013` | 2023 | rejete - texte sur le sujet, pas l'etude citee |
| `distillation-ia-hypocrisie-capitaliste-imperialiste` | Do Artifacts Have Politics? | 1980 | `10.4324/9781315259697-21` | 2017 | accepte (chapitre) |
| `entraide-defaillance-systemique-benevoles-etat` | Money‐Go‐Rounds: The Importance of Rotating Savings  | 1995 | `10.1525/ae.1997.24.3.673` | 1997 | rejete - article d'une autre annee, titre voisin |
| `faire-campagne-pas-exister-gauche-convaincre-agenda` | Gandhi's Rise to Power: Indian Politics 1915-1922 | 1920 | `10.2307/1859188` | 1975 | rejete - compte rendu, pas l'ouvrage |
| `fausses-solutions-verdissage-capitalisme-vert` | Marchandises fictives | 1944 | `10.4000/books.septentrion.6654` | 2013 | rejete - commentaire d'un autre auteur |
| `imperialisme-guerre-pillage-domination` | Les Damnés de la Terre | 1961 | `10.2307/40028250` | 1936 | rejete - compte rendu de 1936, pas Fanon |
| `kinks-consentement-justice-sexualites-libres` | The Prevalence of Paraphilic Interests and Behaviors | 2013 | `10.1080/00224499.2016.1139034` | 2016 | rejete - article posterieur, autre etude |
| `lexique-concepts-mots-lutte` | The dawn of everything | 1909 | `10.1111/1467-8322.12699` | 2022 | rejete - compte rendu du livre, pas le livre |
| `mode-emploi-fiction-mal-lue-concentration-pouvoir-dystopie` | Métavers | 1992 | `10.47854/4cav7c20` | 2026 | rejete - article posterieur sur le terme |
| `monomythe-campbell-single-story-adichie-recits-universels` | THE HERO PATTERN AND THE LIFE OF JESUS | 1976 | `10.1515/9780691234229-014` | 1991 | accepte (chapitre) |
| `monstres-decheance-nationalite-justice-punitive` | Criminality and Economic Conditions | 1905 | `10.2307/3479669` | 1970 | rejete - compte rendu, pas l'ouvrage |
| `mythe-nature-humaine-egoisme-cooperation-altruisme` | The Tragedy of the Commons | 1968 | `10.2307/jj.41379835.6` | 2013 | accepte (chapitre) |
| `paniques-morales-puritanisme-censure-sexualite` | Do longitudinal studies support long-term relationsh | 1972 | `10.1098/rsos.200373` | 2020 | rejete - article posterieur, autre etude |
| `pensee-essentialisante-xenophobie-ia` | Robbers Cave Experiment | 1954 | `10.4135/9781412956253.n456` | 2007 | rejete - notice d'encyclopedie, pas l'etude |
| `performance-masculine-virilite-violence-narratif-sexualite` | Man enough? Masculine discrepancy stress and intimat | 2008 | `10.1016/j.paid.2014.04.021` | 2014 | rejete - article posterieur, autre etude |
| `piliers-irrationalite-humaine-magie-dualisme-simplification` | Maximally Intuitive, Minimally Evidenced: Universal  | 2014 | `10.31234/osf.io/aubem_v1` | 2022 | rejete - preprint posterieur, version non relue |
| `pourquoi-voter-contre-ses-interets` | Unions, Norms, and the Rise in U.S. Wage Inequality | 2011 | `10.4324/9780429499821-13` | 2018 | accepte (chapitre) |
| `pourquoi-voter-contre-ses-interets` | Histoire et conscience de classe | 1923 | `10.1522/cla.lug.his` | 2004 | accepte (edition en ligne) |
| `pouvoirs-prives-ville-entreprise-cheque-repas` | Admiral, the | 1904 | `10.1093/gmo/9781561592630.article.j741100` | 2003 | rejete - notice musicale sans rapport |
| `programmes-gauche-comparaison-ce-quon-peut-reprendre` | “Les jours heureux” | 1933 | `10.3917/hum.hs21.0102` | 2026 | rejete - article de presse posterieur |
| `proliferation-recits-vengeance-art-tissu-social` | The Culture Industry: Enlightenment as Mass Deceptio | 1944 | `10.1515/9780804788090-007` | 2020 | accepte (chapitre) |
| `proliferation-recits-vengeance-art-tissu-social` | Make America Hate Again? The Politics of Vigilante G | 1974 | `10.1080/01956051.2021.1957337` | 2021 | rejete - article posterieur, autre etude |
| `rassembler-eduquer-organiser-echecs-mouvements-gauche` | Educate, Agitate, Organize | 1942 | `10.1515/9780824858582-012` | 2017 | rejete - chapitre homonyme d'un autre ouvrage |
| `rehabiliter-ne-pas-savoir` | The Psychology of Curiosity: A Review and Reinterpre | 1994 | `10.1093/oso/9780199257072.003.0006` | 2007 | accepte (chapitre) |
| `rehabiliter-ne-pas-savoir` | Desirable difficulties | 1994 | `10.12968/sece.2018.14.7` | 2018 | rejete - article posterieur, autre etude |
| État | Nombre | Sens |
| `ok` (200, 202, 3xx) | 131 | accessible |
| `protocole` (`ok` ci-dessus) | - | - |
| `protege` (401, 403, 429) | 116 | l'editeur bloque les robots (Elsevier, Wiley, Taylor & Francis, Cairn, Sage) |
| `mort` / `muet` | 2, puis 0 après vérification | faux positifs : un 500 passager et un délai dépassé |

Les rejets ne sont pas des échecs du script : ils montrent ce qu'il **ne peut pas** voir. Un compte
rendu, une notice d'encyclopédie et un chapitre homonyme portent le même titre que l'œuvre citée avec
une autre année ; seul un lecteur sait que « Books Abroad, 1936 » n'est pas Fanon. La règle qui en
découle est déjà dans les outils : années et type doivent concorder, et le doute se tranche à la main,
jamais en baissant le seuil.
