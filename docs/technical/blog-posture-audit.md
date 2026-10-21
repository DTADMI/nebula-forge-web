# Audit de posture éditoriale du blog NFW

**Propriétaire** : Nebula Forge Web · **Dernière mise à jour** : 2026-10-08

## Pourquoi ce document

La posture du blog NFW est **une règle, pas une intention** :

- **véridique et objectif sur les faits, explicitement partisan sur la politique** ;
- épistémologie **marxiste, matérialiste, anti-impérialiste, décoloniale** (anti-fascisme par conséquence) ;
- patron de **débusquage réfutatif** (« Ce qu'on nous dit / La réalité ») quand le sujet s'y prête ;
- consigne d'**aller au-delà des exemples du demandeur** : contre-exemples, cas comparatifs, précédents historiques, à travers **le monde et les âges**.

Sources de vérité : `blog-communication-strategies.md` (patron 2), `.agents/skills/blog-writing-style/SKILL.md`, et la note de posture `position-editoriale-marxisme-materialiste-anti-imperialiste-decolonial`.

Une règle qu'on ne mesure pas dérive en silence. D'où l'outil.

## L'outil

```bash
node scripts/audit-blog-stance.mjs
```

Il compte, par note publiée (la note de posture elle-même est exclue) :

| Indicateur | Ce qu'il détecte |
| --- | --- |
| Débusquage réfutatif | présence du bloc « Ce qu'on nous dit / La réalité » |
| Vocabulaire matérialiste | classe, capital, exploitation, moyens de production, plus-value, propriété, rente |
| Vocabulaire anti-impérialiste / décolonial | impérialisme, colonialisme, décolonisation, extraction, Sud global, autochtone, spoliation, souveraineté, dette |
| Exemple hors Occident | Afrique, Asie, Amérique latine, Caraïbes, peuples autochtones, cas nommés (Haïti, Brésil, Chili, Kerala, Rojava, Mondragón, zapatistes, etc.) |
| Exemple historique large | XVIe à XIXe siècle, dates antérieures à 1900, Antiquité, Moyen Âge |

## Résultat du 2026-10-19 (157 notes)

| Indicateur | Taux |
| --- | --- |
| Débusquage réfutatif | **10,2 %** (16/157) |
| Vocabulaire matérialiste | **97,5 %** (153/157) |
| Vocabulaire anti-impérialiste / décolonial | **98,1 %** (154/157) |
| Vocabulaire matérialiste | **100,0 %** (157/157) |
| Vocabulaire anti-impérialiste / décolonial | **100,0 %** (157/157) |
| Exemple hors Occident | **100,0 %** (157/157) |
| Exemple historique large | **84,7 %** (133/157) |

Notes encore sans au moins un marqueur (matérialiste, anti-impérialiste, hors-Occident) : **0**. La file de posture est **cloturee** : chaque note porte au moins un marqueur des trois, et les quatre marqueurs progressent ensemble (le marqueur historique, plus rare, se trouve dans 84,7 % des notes).

**Correctif de mesure (2026-10-19).** Les mots-clés étaient bornés avec `\b`, qui en JavaScript est **ASCII** : une lettre accentuée y est un non-mot. Conséquence, plusieurs mots-clés ne pouvaient **jamais** matcher, ni en fin de mot (`propriété`, `salarié`, `souveraineté`), ni au début (`Éthiopie`, `Égypte`, `Algérie`). Les bornes sont désormais calculées sur les lettres et chiffres Unicode (`(?<![\p{L}\p{N}])…(?![\p{L}\p{N}])`, drapeau `u`). Le correctif fait monter le matérialiste de 84,0 % à 85,9 %, l'anti-impérialiste de 67,3 % à 67,9 % et le hors-Occident de 51,9 % à 53,2 % : c'étaient des notes déjà conformes que l'outil ne voyait pas. Il retire aussi des **faux positifs** : l'accent servait de borne en ASCII, donc « rente » était compté dans « cohérente » ou « différente ». La mesure s'ajuste donc dans les deux sens, vers le vrai.

**Deuxième correctif (historique).** Le motif `HISTORICAL` n'avait pas le drapeau `i` : « L'Antiquité » en début de phrase ne matchait pas `antiquit`, et la même cécité frappait tout marqueur en capitale. Le drapeau est ajouté ; l'historique passe de 59,0 % à 60,9 %.

**Troisième correctif (radicaux tronqués).** Neuf alternatives étaient des **radicaux** terminés par une lettre, donc toujours suivis d'une autre lettre dans le mot réel : `impérialis`, `colonialis`, `décoloni`, `néocoloni`, `extractivis`, `matérialis`, `materialis`, `prolétari`, `capitalis`. La borne de fin exigeait une frontière de mot, jamais présente : « impérialisme », « colonialisme », « décolonisation », « matérialiste », « capitalisme » ne matchaient **jamais**. Les formes réelles sont désormais énumérées. Le matérialiste passe de 89,7 % à 94,9 %, l'anti-impérialiste de 76,3 % à 81,4 %, et la file tombe de 66 à 59 notes. Encore une fois, ce n'étaient pas de nouvelles conformités : l'outil ne voyait pas ce qui était écrit.

**Quatrième correctif (démonymes fléchis).** Même famille, côté hors-Occident : les formes plurielles et féminines des démonymes ne matchaient pas (`maorie(s)`, `inuit(s)`, `mapuche(s)`, `aymara(s)`, `quechua(s)`, `zapatiste(s)`, `sud-africain(e)(s)`), alors que `zapatis` et `Maori` étaient eux-mêmes des radicaux tronqués. Dix notes du corpus contenaient une forme fléchie invisible. Le hors-Occident passe de 74,5 % à 75,2 %, et une note déjà conforme (`proliferation-recits-vengeance-art-tissu-social`, qui dit « maories » et « Ubuntu sud-africain ») sort de la file. Le défaut n'était pas dans les notes : il était dans la lecture.

**Avertissement de lecture sur le débusquage.** Le taux passe de 60,8 % à 10,3 %, mais ce n'est pas une chute de la réfutation : c'est en partie un **effet du passage de voix** du 2026-10-18/19. La passe de style a ramené des blocs mécaniques « Ce qu'on nous dit / La réalité », répétés à l'identique sur chaque mythe, dans la prose (par exemple sur `mythes-logement-abordable-montreal`). L'argument reste, l'étiquette disparaît. C'est un arbitrage assumé entre le patron de débusquage et la règle de voix humaine ; l'outil compte une forme, pas une présence. Il faut donc relire, pas conclure.

## Résultat du 2026-10-08 (120 notes)

| Indicateur | Taux |
| --- | --- |
| Débusquage réfutatif | **60,8 %** (73/120) |
| Vocabulaire matérialiste | **78,3 %** (94/120) |
| Vocabulaire anti-impérialiste / décolonial | **55,8 %** (67/120) |
| Exemple hors Occident | **37,5 %** (45/120) |
| Exemple historique large | **44,2 %** (53/120) |

Une première passe du 2026-10-08 a renforcé trois notes où l'ajout était pertinent : fiducie foncière de Caño Martín Peña (Porto Rico), manuscrits de Tombouctou (Mali), alphabétisation du Kerala (Inde). Elle a fait passer le hors-Occident de 35,8 % à 37,5 % et l'historique de 43,3 % à 44,2 %.

## Lecture honnête

**Ce qui est solide.** Le vocabulaire matérialiste est présent dans près de huit notes sur dix. La dimension de classe et d'exploitation est donc bien installée.

**Ce qui est faible.** Les **exemples hors Occident** (35,8 %) et les **exemples historiques larges** (43,3 %) sont les deux points faibles. Le corpus reste centré sur le Québec, le Canada et l'Occident. C'est exactement ce que la consigne « aller au-delà des exemples du demandeur » cherche à éviter : un blog décolonial qui ne cite que des cas du Nord global rate sa propre posture.

**Ce qui n'est pas un défaut.** Une note sur une élection municipale de Montréal n'a pas à citer Haïti. Les règles sont des **orientations**, pas des cases à cocher partout. L'audit sert à trouver les notes **à relire**, pas à décerner un certificat.

**Limite de l'outil.** Ce sont des **proxies lexicales** : elles détectent l'absence, pas la qualité. Un texte peut citer « Haïti » et dire n'importe quoi. L'outil ne remplace pas la relecture ; il la cible.

## Prochaine passe proposée (non forcée par l'outil)

Priorité aux notes où l'ajout d'un cas comparatif est **pertinent**, c'est-à-dire où le texte traite d'un mécanisme général (logement, école, communs, travail, dette) que d'autres pays ont résolu autrement :

1. notes récentes sur les communs et les modèles alternatifs (fiducie foncière, bibliothèques d'objets, économie-bibliothèque, école) ;
2. notes de politique économique où un contre-exemple existe réellement (logement social, financement public, extraction) ;
3. notes historiques, où la profondeur manque le plus.

Ne jamais ajouter un exemple qui ne sert pas l'argument : la règle « détail séduisant hors sujet » s'applique. Un exemple décoratif réduit la mémorisation du message central.

## Comment relancer

```bash
node scripts/audit-blog-stance.mjs            # rapport et liste des notes à relire
```
