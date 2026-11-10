# Lecture audio des notes de blog

**Propriétaire** : Nebula Forge / darke.000 · **Dernière mise à jour** : 2026-11-09

## Objectif

Offrir une version audio de chaque note, **au début de l'article, à la vitesse
choisie**. Aucun autoplay, aucun pistage : l'audio reste une option et le texte
demeure la source de vérité (priorité absolue : ne jamais faire le mal).

La direction retenue est la **synthèse vocale du navigateur**, **sans aucun
fichier ni stockage**. NFW applique le skill transversal
`.agents/skills/audio-articles/SKILL.md` (NF-AUDIO-001) et utilise le **composant
canonique** copié depuis `ascent-legacy`.

## État dans NFW

| Élément                                                            | État                                                |
| ------------------------------------------------------------------ | --------------------------------------------------- |
| Lecteur accessible en tête de note                                 | ✅ `components/blog/blog-audio-player.tsx`          |
| Synthèse vocale du navigateur (moteur par défaut)                  | ✅ aucune génération, aucun fichier, aucun stockage |
| Voix neuronale locale (Piper en WebAssembly, NF-AUDIO-002)         | ✅ proposée quand la voix du système est mécanique |
| Cache audio persistant des morceaux déjà entendus                  | ✅ API Cache, borné (entrées et quota) |
| Liste de voix qui suit le moteur actif                             | ✅ modèle affiché en local, voix système sinon |
| Signets locaux (marquer, reprendre, retirer)                       | ✅ par note, dans le navigateur seulement |
| Deux timbres français, un téléchargement par voix choisie          | ✅ Siwis et Tom, choix mémorisé |
| Lecture : vitesse, voix, volume, tonalité                          | ✅ + mémorisés                                      |
| Surbrillance du mot lu                                             | ✅ API CSS Custom Highlight                         |
| Reprendre au clic sur un mot / lire la sélection                   | ✅                                                  |
| Clavier (phrase, paragraphe, vitesse, suivi, focus)                | ✅                                                  |
| Suivi du défilement activable                                      | ✅                                                  |
| Avance rapide + position mémorisée par article                     | ✅                                                  |
| Minuteur de sommeil                                                | ✅ arrêt en fin de phrase                           |
| Confort de lecture (taille, interligne, espacement, thèmes, focus) | ✅                                                  |
| Temps restant estimé                                               | ✅                                                  |
| Fichier pré-généré                                                 | ❌ retiré (coût de stockage non justifié)           |
| Matrice navigateurs (Chromium, Firefox, WebKit, mobile)            | ✅ `e2e/blog-audio.spec.ts`                         |

## Comment fonctionne la synthèse vocale

Le navigateur expose `window.speechSynthesis` et l'objet
`SpeechSynthesisUtterance`. On lui confie un texte, une langue et des réglages
(`rate`, `pitch`, `volume`, `voice`), puis on appelle `speak()`. Les commandes
`pause()`, `resume()` et `cancel()` contrôlent la lecture.

- **Les voix sont fournies par le système ou le navigateur.** Edge et Safari
  utilisent souvent des voix **locales** (hors ligne) ; Chrome peut utiliser des
  voix **réseau** selon la plateforme. La liste se charge de façon **asynchrone**
  (`voiceschanged`), donc le lecteur la rafraîchit à l'arrivée.
- **Pas de position temporelle.** Contrairement à un fichier, la synthèse
  n'expose pas de `currentTime`. Le lecteur découpe la note en **segments**
  (phrases, moins de 240 caractères) et affiche l'avancement `segment / total`.
- **Un segment trop long est tronqué sans erreur.** Chromium documente l'échec
  silencieux au-delà d'une certaine taille (`issues.chromium.org/41346274`) ; les
  navigateurs fondés sur speech-dispatcher se comportent de même. Le découpage
  doit donc *garantir* la borne, pas seulement la viser.
- **Chaque segment émet `onstart`, `onend`, `onboundary`, `onerror`.** Un
  `cancel()` déclenche `onerror` avec `interrupted` ou `canceled` : ces cas sont
  ignorés pour ne pas afficher une fausse erreur.
- **Un geste utilisateur est requis pour démarrer** (iOS notamment) : d'où
  l'absence d'autoplay.
- **La lecture s'arrête si l'on quitte la page** ; à la fin du dernier segment,
  le lecteur repasse en pause.

### Bornage des segments et texte parlé (corrigé le 2026-10-19)

Deux défauts se voyaient d'abord à l'oreille, et les mesures les ont circonscrits.

**Des pans entiers sautés.** Le découpage ne coupait qu'entre les phrases ; un
« paragraphe » sans ponctuation finale (les listes de sources séparées par `·`)
devenait **un seul segment de 200 à 2 600 caractères**. Mesuré sur les 157 notes
publiées : **1 002 segments sur 11 434 dépassaient 240 caractères**, 22 dépassaient
1 000, le plus long faisait 2 623. Le navigateur en tronquait la fin, qui n'était
donc jamais lue. `splitIntoSpeechChunksWithWordIndex` borne maintenant chaque
segment en coupant **sur les espaces** (jamais à l'intérieur d'un mot, sinon la
carte mot-à-mot se décale de tout ce qui suit), et un jeton insécable plus long
que la borne (une URL nue) reste entier : c'est le seul cas autorisé à la
dépasser. La segmentation utilise `Intl.Segmenter` quand il existe, ce qui garde
`1.5` dans un même morceau là où l'ancienne expression régulière le coupait en
`1.` + `5`.

**Apostrophes et prononciations bizarres.** `normalizeForSpeech` replie les
apostrophes typographiques sur `'` (la forme que le phonemiseur traite comme
élision française dans toutes les positions) et remplace le séparateur `·` par une
virgule de pause : sans cela espeak-ng lit `a · b · c` comme `a point b point c`.
La normalisation est **conservatrice en jetons** : la carte des mots du DOM
compte `\S+` et sert d'index à la surbrillance, au clic et aux sauts, donc retirer
ou ajouter un jeton décalerait tout ce qui suit.

**Confidentialité.** Le moteur vocal n'est pas choisi explicitement par NFW : le
navigateur utilise la voix disponible. Quand une voix locale existe, elle est
préférée ; sinon, une voix réseau du navigateur peut être employée. Aucun texte
n'est envoyé à un service tiers géré par NFW.

## Voix neuronale locale (NF-AUDIO-002, 2026-11-09)

### Le défaut tel qu'il a été mesuré

Le lecteur ne choisit pas sa voix : il demande au navigateur de parler, et le
navigateur parle avec la voix que le système lui donne. Sur ce poste (Pop!_OS
24.04), la chaîne est la suivante, mesurée le 2026-11-09 :

```bash
spd-say -O    # modules de sortie : espeak-ng, piper-generic
spd-say -L    # 13 363 entrées, TOUTES des variantes espeak-ng
```

Aucune voix Piper n'apparaît dans `spd-say -L` (`siwis`, `ljspeech` : absentes).
La conséquence est mécanique : un navigateur ne peut choisir qu'une voix du
module **par défaut**, et ce module est `espeak-ng`, dont la voix est robotique
par construction. Le défaut n'est donc pas dans la page : la même page, sur
Windows ou Android, lit avec une voix naturelle.

Pourquoi ne pas simplement mettre Piper par défaut ? Parce que le module
générique de speech-dispatcher **joue l'audio lui-même et ne rend la main qu'à la
fin**, alors que le pont vocal de Firefox est synchrone : le navigateur gèle
complètement, ce qui a été mesuré trois fois le 2026-10-19. Cette voie est
fermée, et l'est pour tous les systèmes : une recette d'hôte ne corrige que
Linux.

### La réponse : synthétiser dans la page

Le lecteur embarque désormais un moteur neuronal **local** : Piper (VITS) via
ONNX Runtime Web, dans un Web Worker, avec le phonémiseur Piper compilé en
WebAssembly. Le texte ne quitte jamais l'appareil, rien n'est généré côté
serveur, aucun fichier audio n'est stocké, et le résultat ne dépend plus du
système d'exploitation ni du navigateur.

Mesures du 2026-11-09 (modèle `fr_FR-siwis-medium`, 1 thread, sans isolation
cross-origin), identiques sur Firefox 155, Chromium et WebKit :

| Mesure | Valeur |
| --- | --- |
| Synthèse de 6,6 s d'audio | 1,1 s (RTF 0,17) |
| Phrasé + inférence pour une phrase de 200 caractères | 1,1 à 1,6 s |
| Construction de la session ONNX (modèle en cache) | 0,9 s |
| Chaînage de deux phrases (prélecture active) | sans silence mesurable |
| Poids téléchargé, une seule fois, par langue | 93 Mo |

Le lecteur applique une échelle qui va du moins coûteux au dernier recours
(`lib/audio/engine-ladder.ts`, testé unitairement) :

1. **voix neuronale du système** (Windows, macOS, iOS, Android, Edge) : rien à
   télécharger, on la garde ;
2. **voix neuronale locale** : proposée seulement quand la voix du système est
   mécanique (`espeak`) ou absente (Brave, LibreWolf, Mullvad masquent la liste) ;
3. **voix du système telle quelle** : toujours utilisable, honnêtement étiquetée.

Le téléchargement n'a jamais lieu tout seul : il faut cliquer. Le modèle est
gardé par l'API Cache (`nf-neural-voice-v1`), donc la deuxième visite ne
retélécharge rien et la lecture fonctionne hors ligne.

### Ce que le seam du moteur a coûté

`NarrationEngine` ne parle plus lui-même : il demande à un **backend** de dire un
morceau et écoute trois rappels (`onStart`, `onBoundary`, `onDone`). Le backend
par défaut est `SystemSpeaker` (Web Speech, comportement inchangé) ; le backend
neuronal est `NeuralSpeaker`. La carte des mots, la surbrillance, le clic pour
reprendre, le suivi du défilement, la position mémorisée et le minuteur de
sommeil sont réutilisés tels quels, ce qui est la seule façon de ne pas
dupliquer la logique de lecture. Les trois hôtes (NFW, Ascent Legacy,
StoryForge) partagent le même fichier, et `scripts/check-narration-core-sync.mjs`
échoue si une copie diverge.

### La liste de voix vient d'une seule fonction (portée depuis VoxForge)

NFW construisait sa liste de voix à deux endroits (les voix du navigateur pour le
moteur système, les modèles livrés pour le moteur local). VoxForge avait déjà
mesuré le défaut que cela produit : un sélecteur listant 13 362 variantes espeak-ng
alors qu'un modèle Piper parlait, où choisir un nom ne changeait rien. La règle est
maintenant une fonction pure, `voiceOptionsFor(engine, sources)`, avec
`heardQuality` : le lecteur ne peut plus offrir une voix que le moteur actif ne sait
pas dire, et le libellé affiché porte la langue. Testée unitairement (liste locale,
liste système classée et bornée, liste vide plutôt qu'inventée).

### Signets : plusieurs repères par note (NF-UX-013)

Le lecteur mémorisait une seule position par note, ce qui ne suffit pas quand on
étudie un texte : on veut retrouver la définition, puis le contre-argument, puis le
passage à citer. Le panneau d'options porte donc « Marquer cet endroit », une liste
des signets de la note (numéro de phrase et début de la phrase), la reprise au clic
et le retrait.

Contraintes tenues : rien ne quitte l'appareil, la liste est bornée à 50 entrées par
note, un signet reposé au même endroit le remplace au lieu de le dupliquer, et une
donnée illisible en stockage est ignorée au lieu de casser le lecteur. Les
opérations sont des fonctions pures (`lib/audio/bookmarks.ts`), testées
unitairement ; l'e2e (Chromium, Firefox, WebKit) vérifie création, persistance après
rechargement et retrait.

### Un téléchargement de 63 Mo peut être annulé

Le premier usage télécharge une voix : 63 Mo. Sans issue, c'est un piège sur un
forfait mobile, ou pour qui change d'avis. Le bouton « Annuler », visible pendant le
téléchargement, appelle `NeuralVoice.abort()` : la requête et la boucle de lecture du
flux s'arrêtent, le flux est libéré, **rien n'est écrit dans le cache** (aucun fichier
à moitié téléchargé ne peut être pris pour un modèle valide), et l'offre revient sans
message d'erreur, parce qu'une annulation n'est pas une panne.

Mesure du 9 novembre (réponse du modèle retardée de 20 s pour avoir le temps
d'annuler) : après « Annuler », `data-audio-neural` repasse à `idle`, l'offre et le
bouton de téléchargement reviennent, aucun message d'erreur, cache vide, aucune
erreur console. Gardes : `tests/unit/neural-voice-fetch.test.ts` (flux fusionné,
annulation en cours de flux, échec HTTP réel, et `isAbort` qui distingue annulation et
panne).

### Ce que nous stockons est visible et effaçable

Le cache audio est utile (une phrase déjà entendue ne se resynthetise pas) mais il
écrit sur l'appareil du lecteur. Un stockage qu'on crée sans le montrer est un
stockage qu'on subit : le panneau d'options affiche donc « Phrases audio gardées sur
cet appareil : N » et un bouton « Vider » qui appelle `clearSynthCache()`.

Mesure du 9 novembre : après 12 s de lecture avec la voix neuronale, la ligne
affiche 2 et l'API Cache contient 2 entrées ; après « Vider », la ligne affiche 0 et
le cache est vide. La ligne n'apparaît **pas** avant l'activation de la voix locale
(aucun contrôle mort, rien n'est stocké tant que rien n'est synthétisé).

### Deux timbres, un seul téléchargement (9 novembre 2026)

Une voix unique n'est pas un choix. Deux timbres français sont donc livrés :
`fr_FR-siwis-medium` (par défaut) et `fr_FR-tom-medium`, tous deux sous CC BY 4.0
(données SIWIS). Le sélecteur de voix suit le moteur : il liste les modèles
disponibles, et **choisir un modèle le télécharge au moment du choix**, avec la
progression déjà en place. Le phonémiseur et le moteur d'inférence ne sont
téléchargés qu'une fois, quel que soit le nombre de voix.

Mesures du 9 novembre (profil persistant, page française, réseau local) :

| Mesure | Valeur |
| --- | --- |
| Première voix chargée (Siwis) | 1,38 s |
| Bascule vers Tom | 1,34 s (téléchargement + session) |
| Après redémarrage du navigateur | Tom rechargé seul en 1,26 s, sans clic |
| Lecture après bascule | audio joué, curseur qui avance |
| Taille des artefacts de build | 211 Mo (4 modèles + phonémiseur + runtime) |

Le coût est assumé et borné : il est côté déploiement, pas côté lecteur, et un
lecteur qui ne change jamais de voix ne télécharge jamais la seconde.

### Quatre pannes silencieuses trouvées en chemin

- **La CSP refusait le média.** Sans directive `media-src`, le navigateur
  retombe sur `default-src 'self'` et **refuse les URL `blob:`** : la voix se
  synthétisait correctement, l'audio ne jouait pas, et seule la console le
  disait. `media-src 'self' blob:` est maintenant explicite.
- **Le curseur de progression disparaissait.** L'avis « aucune voix visible »
  remplaçait la barre de progression alors qu'une voix locale était chargée et
  jouait. Une voix locale est une vraie voix : l'avis est supprimé dès qu'elle
  est prête.
- **Une synthèse qui échoue en cours de lecture était sautée en silence** (9
  novembre 2026). Le repli « un morceau raté n'arrête pas la lecture » était juste
  pour un plantage isolé, faux pour un moteur mort : le lecteur traversait toute la
  note sans un son et sans un mot. Désormais l'erreur est montrée, la lecture
  s'arrête, et le bouton de reprise déjà présent relance le chargement (garde :
  `tests/unit/neural-speaker.test.ts`).
- **La voix « revenait robotique » après un redémarrage** (signalé le
  9 novembre 2026, alors que la voix neuronale avait bien été entendue). La
  préférence était enregistrée, mais l'activation exigeait un clic à chaque
  visite : un rechargement retombait donc sur la voix du système, mécanique. Un
  modèle déjà présent sur l'appareil n'est pas un téléchargement : il est
  rechargé au démarrage sans rien demander (`shouldAutoLoadNeuralVoice`). Vérifié
  par un profil de navigateur persistant : voix neuronale de retour en 1,2 s,
  sans clic, et le curseur avance toujours.

### Ce qui a été repris de VoxForge, et ce qui a été écarté

La comparaison des deux lecteurs (9 novembre 2026) a listé six manques. Trois
sont maintenant faits, trois sont refusés ou différés, avec leur raison.

| Recommandation | Décision | Pourquoi |
| --- | --- | --- |
| Cache audio persistant | **fait** | Réécouter un passage resynthétisait tout : 1,1 s de calcul pour 6,6 s d'audio. Les morceaux sont gardés dans l'API Cache, clé `modèle + vitesse + hash du texte` (le texte de l'article n'est pas stocké), bornés à 240 entrées et bloqués au-delà de 85 % du quota. Mesuré au 9 novembre avec un profil persistant : première lecture 2 requêtes de synthèse, deuxième lecture du même passage **0**. |
| Liste de voix qui suit le moteur | **fait** | VoxForge avait mesuré le défaut : 13 362 variantes espeak-ng listées alors que la voix locale parlait, donc un menu inutilisable. Quand la voix locale est active, le lecteur affiche le modèle qui tourne (`NEURAL_VOICES[lang].id`) au lieu d'un sélecteur mort (`voiceSelectorFor`, testée). |
| Deuxième timbre français | **fait** | Un seul timbre n'est pas un choix. `fr_FR-tom-medium` rejoint `fr_FR-siwis-medium` : le sélecteur liste les deux, et **seule la voix choisie est téléchargée** (jamais les deux). Coût assumé côté déploiement : 63 Mo de plus dans `public/audio-voices/` (211 Mo au total), mesuré à la compilation. Le choix est mémorisé et revient au démarrage. |
| Signets locaux | **fait** | La position mémorisée ne suffit pas à qui étudie une note : il faut plusieurs repères. `lib/audio/bookmarks.ts` (opérations pures, testées), 50 signets par note, stockés dans le navigateur, avec reprise et retrait. Aucun compte, aucun envoi : vider les données du site les efface, et c'est dit dans l'interface. |
| Lecture continue en changeant d'onglet | **refusé** | Une page statique ne peut pas continuer à parler quand on la quitte. Cela demanderait une extension ou un mini-lecteur, c'est-à-dire un autre produit. |
| Export audio (MP3, M4B) | **refusé** | C'est exactement le stockage que NF-AUDIO-001 a écarté (246 Mo pour 133 notes, coût récurrent). Un blogue n'a pas de bibliothèque à emporter. |

### Coût et licences, dits franchement

Les fichiers de voix ne sont pas commités : `scripts/fetch-audio-voices.mjs` les
télécharge avant `build` et `dev`, vérifie leur **empreinte SHA-256** et échoue
plutôt que de livrer une voix fausse. `public/audio-voices/` est ignoré par git.

- `fr_FR-siwis-medium` : données SIWIS (Honnet, Lazaridis, Garner, Yamagishi,
  2017), **CC BY 4.0**, attribution affichée dans le lecteur.
- `en_US-ljspeech-medium` : LJ Speech Dataset, **domaine public**.
- Phonémiseur `@diffusionstudio/piper-wasm` (Piper + espeak-ng) : MIT.
- `onnxruntime-web` 1.20.0 (trois fichiers servis) : MIT. Il n'est pas une
dépendance npm : le paquet tirait `protobufjs`, dont le script d'installation fait
échouer `pnpm install --frozen-lockfile` sur Vercel. Les fichiers sont téléchargés
et vérifiés par empreinte, comme les voix.

Limites assumées : 93 Mo de téléchargement à la première utilisation par langue
(proportionné : seuls les appareils à voix mécanique le proposent) ; pas de
contrôle de tonalité avec la voix neuronale (Piper n'en a pas, la commande est
donc retirée au lieu d'être morte) ; la vitesse passe par `length_scale` du
modèle, donc changer de vitesse relit la phrase en cours.

### Vérification

- `e2e/blog-audio.spec.ts` (Chromium, Firefox, WebKit) : l'offre apparaît avec
  une voix mécanique, **n'apparaît pas** avec une voix neuronale du système, et
  un téléchargement en échec est annoncé au lieu de laisser un bouton mort.
- `node scripts/fetch-audio-voices.mjs --check` : les fichiers attendus sont là
  et correspondent aux empreintes.
- `tests/unit/synthesis-cache.test.ts` : clé de cache stable, séparée par modèle,
  vitesse et texte, sans le texte de l'article dans la clé.
- `node scripts/check-narration-core-sync.mjs` : le moteur partagé est identique
  dans les trois hôtes (autotest inclus).
- Mesure manuelle ci-dessus, refaite avec les fichiers réellement servis.

## Pourquoi la synthèse plutôt que des fichiers

- **Rien à générer, rien à héberger.** NFW est statique, sans base ni stockage
  objet : la synthèse supprime entièrement la question du stockage.
- **Jamais périmé.** Toute correction de texte est lue immédiatement, alors qu'un
  fichier pré-généré doit être régénéré à chaque modification.
- **Coût nul et vie privée.** Aucun appel payant, aucun enregistrement conservé.
- **Le lecteur garde le choix.** La vitesse et la voix sont ajustables, ce qu'un
  fichier fixe ne permet pas au-delà du `playbackRate`.

## Moteur partage (narration-core)

La logique de lecture vit dans **un seul module neutre**, sans framework :
`lib/audio/narration-core.js` (+ `narration-core.d.ts`). Il contient la carte des
mots (`collectAudioWords`, `wordIndexAtPoint`), le decoupage
(`splitIntoSpeechChunksWithWordIndex`), la machine a etats et le moteur
`NarrationEngine` (un segment a la fois, surbrillance, suivi, focus, position).

Deux consommateurs, une seule source :

- le **lecteur public** (`components/blog/blog-audio-player.tsx`) importe le
  moteur et ne garde que l'UI et le confort de lecture ;
- l'**editeur d'authoring** (`scripts/authoring-editor.html`, HTML/JS autonome)
  le recoit **inline** : `scripts/authoring-server.mjs` lit le module, retire les
  prefixes `export ` et remplace le marqueur `// @@NARRATION_CORE@@` avant de
  servir la page. Aucun serveur de modules n'est necessaire, et le code reste
  identique a celui importe par React.

`lib/audio/plain-text.ts` et `lib/audio/word-tracking.ts` ne sont plus que des
points de re-export, pour ne pas casser les imports existants ni les tests.

## Composant

`components/blog/blog-audio-player.tsx`, client, **sans dépendance UI** (boutons
HTML natifs + Tailwind) pour rester copiable partout. Props :

| Prop     | Rôle                                               |
| -------- | -------------------------------------------------- |
| `text`   | Texte brut de la note ; rien ne s'affiche si vide  |
| `lang`   | `fr` ou `en`, pour choisir une voix correspondante |
| `title`  | Libellé visible                                    |
| `speeds` | Vitesses, par défaut `0,75 / 1 / 1,25 / 1,5 / 2`   |
| `labels` | Remplacement de chaque libellé (i18n)              |

Il ne se rend **que si l'appareil expose `speechSynthesis`** : sinon la note reste
un simple article, sans contrôle mort. Les helpers de texte vivent dans
`lib/audio/plain-text.ts` (`markdownToPlainText`, `splitIntoSpeechChunks`).

## Accessibilité

- Contrôles natifs (`button`, `progress`, `select`) : clavier et lecteurs d'écran.
- Le lecteur est une région nommée ; chaque contrôle a un nom accessible.
- La vitesse et la voix sont des contrôles de premier plan.
- Une erreur s'affiche en `role="alert"` ; jamais de bouton mort silencieux.
- `prefers-reduced-motion` respecté (aucune animation propre au lecteur).

## Fonctions de lecture avancees

### Ce que font les applications du marche

Recherche effectuee sur Speechify, ElevenReader, Readwise Reader, Microsoft
Immersive Reader, NaturalReader et Voice Dream Reader (sources en bas de page).
Fonctions qu'elles offrent, et decision pour NFW :

| Fonction                                            | Qui l'offre                               | NFW                                             |
| --------------------------------------------------- | ----------------------------------------- | ----------------------------------------------- |
| Surbrillance du mot lu, synchronisee                | Speechify, ElevenReader, Immersive Reader | ✅ API Custom Highlight                         |
| Reprendre la lecture en cliquant un mot             | NaturalReader, Readwise, Speechify        | ✅ clic sur un mot                              |
| Raccourcis clavier                                  | NaturalReader, Immersive Reader           | ✅ Espace, ← →, ↑ ↓, Page↑↓, F, L, Debut, Echap |
| Suivi du defilement (viewport) activable            | Readwise, Immersive Reader                | ✅ bouton, memorise                             |
| Saut de phrase avant/arriere                        | Voice Dream, Readwise                     | ✅                                              |
| Saut de paragraphe avant/arriere                    | Immersive Reader, Readwise                | ✅ boutons + PageUp/PageDown                    |
| Avance rapide (seek)                                | Readwise, ElevenReader                    | ✅ curseur sur les segments                     |
| Vitesse memorisee                                   | Voice Dream, NaturalReader                | ✅                                              |
| Voix memorisee                                      | Voice Dream, NaturalReader                | ✅                                              |
| Previsualisation de la voix                         | ElevenReader, Speechify                   | ✅ bouton                                       |
| Volume                                              | Voice Dream                               | ✅ + memorise                                   |
| Tonalite (pitch)                                    | plusieurs lecteurs                        | ✅ + memorise                                   |
| Minuteur de sommeil                                 | Voice Dream                               | ✅ 5/15/30/60 min, arret en fin de phrase       |
| Reprise de la position par article                  | Readwise, ElevenReader                    | ✅ cle = slug                                   |
| Temps restant estime                                | ElevenReader, Readwise                    | ✅                                              |
| Confort de lecture (taille, interligne, espacement) | Immersive Reader                          | ✅ memorise                                     |
| Themes de lecture (sepia, contraste)                | Immersive Reader                          | ✅                                              |
| Mode focus / ligne de lecture                       | Immersive Reader                          | ✅ estompe le reste (approximation)             |
| Lire la selection                                   | Speechify, NaturalReader                  | ✅                                              |
| Aide / raccourcis decouvrables                      | NaturalReader, Immersive Reader           | ✅ panneau repliable                            |
| Menu au clic (Copier, Surligner, Traduire)          | NaturalReader                             | ❌ NFW statique, sans base                      |
| Surligner ou annoter pendant l'ecoute               | Readwise                                  | ❌ NFW statique, sans compte                    |
| Traduire pendant la lecture                         | Immersive Reader, NaturalReader           | ❌ exige une API tierce                         |
| Definition de mot / dictionnaire                    | Immersive Reader                          | ❌ reporte (le glossaire NFW en tient lieu)     |
| Playlists / bibliotheque                            | Voice Dream                               | ❌ pas de file multi-documents                  |
| Telechargement hors ligne                           | ElevenReader                              | ❌ exclu par conception (sans stockage)         |
| Voix IA personnalisees                              | ElevenReader, Speechify                   | ❌ service payant tiers refuse                  |
| OCR / capture d'ecran                               | Speechify                                 | ❌ hors perimetre                               |
| Gestes casque                                       | Readwise                                  | ❌ natif, hors web                              |

### Niveau d'implementation, fonction par fonction

La table ci-dessus compare la COUVERTURE ; voici le niveau reel de chacune, verifie
dans le code le 2026-10-17 :

| Niveau               | Fonctions                                                                                                                                                                                                                                                                                                       | Preuve ou limite                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Complet              | surbrillance du mot, clic pour reprendre, raccourcis, suivi du defilement, saut de phrase et de paragraphe, avance rapide, position par article, vitesse, voix, volume, tonalite, previsualisation de voix, minuteur de sommeil, temps restant, confort de lecture, themes, mode focus, lire la selection, aide | `components/blog/blog-audio-player.tsx` et `lib/audio/narration-core.js` ; 5 tests unitaires du moteur |
| Partiel, avec raison | surbrillance AU MOT : seulement la ou le navigateur emet `onboundary` (Firefox et Safari ne l'emettent pas) ; ailleurs c'est la PHRASE entiere qui est surlignee                                                                                                                                                | degradation documentee, jamais un bouton mort                                                          |
| Retire, avec raison  | fichier pre-genere : le cout de stockage ne se justifie pas pour un site statique, et le fichier serait toujours en retard sur le texte                                                                                                                                                                         | NF-AUDIO-001                                                                                           |
| Differe              | definition de mot, traduction, playlists multi-documents, telechargement hors ligne, voix IA personnalisees, OCR, gestes casque                                                                                                                                                                                 | hors perimetre, ou exige un service tiers ou un compte : refuse par conception                         |

Deux forces face au marche : NFW ne stocke RIEN et n'appelle AUCUN service tiers,
donc une correction du texte est lue immediatement (un fichier pre-genere doit
etre regenere) et aucune donnee ne sort du navigateur. Deux limites assumees : pas
de bibliotheque multi-documents (Voice Dream) ni d'annotation persistante pendant
l'ecoute (Readwise), parce que NFW est statique et sans compte.

### Implementation (NFW)

Quatorze fonctions composent le lecteur, **sans stockage serveur** et **sans
mutation du DOM** :

1. **Surbrillance du mot en cours.** `SpeechSynthesisUtterance.onboundary`
   rapporte un index de caractere ; on le traduit en index de mot (meme regle
   `\S+`), puis on peint un `Range` avec l'API **CSS Custom Highlight**
   (`::highlight(nf-audio-word)`). Quand `onboundary` ne se declenche pas
   (Firefox, Safari), on surligne la **phrase** entiere.
2. **Reprendre au clic sur un mot.** Un `Range` par mot
   (`lib/audio/word-tracking.ts`) ; un clic est converti en index de mot
   (`caretPositionFromPoint` / `caretRangeFromPoint`, repli sur les rectangles),
   puis la lecture reprend au mot clique.
3. **Raccourcis clavier.** Espace (lecture/pause), ← → (phrase), Page↑↓
   (paragraphe), ↑ ↓ (vitesse), F (suivi), L (focus), Debut (recommencer), Echap
   (pause). Ignores dans les champs de saisie et avec un modificateur.
4. **Suivi du defilement.** Si active, la page defile vers le mot lu seulement
   quand il sort du viewport (`block: center`), en respectant
   `prefers-reduced-motion`.
5. **Reprise de la position.** Position (segment + mot) memorisee par article
   (`nf-article-audio-positions`) ; a la reouverture, le lecteur repart de la.
6. **Avance rapide.** Curseur (`input[type=range]`) sur les segments ; si la
   lecture est active, elle reprend au point choisi.
7. **Saut de paragraphe.** Les debuts de bloc sont detectes dans le DOM ; les
   boutons (et Page↑↓) sautent de paragraphe en paragraphe.
8. **Minuteur de sommeil.** 5/15/30/60 min ; l'arret se fait **en fin de phrase**,
   jamais au milieu.
9. **Voix et vitesse** memorisees, plus **previsualisation** de la voix choisie.
10. **Volume et tonalite**, memorises.
11. **Temps restant estime**, calcule a partir des mots restants et du rythme.
12. **Confort de lecture** : taille du texte, interligne, espacement des lettres,
    memorises ; appliques au corps de l'article seulement.
13. **Themes de lecture** (normal, sepia, contraste eleve) et **mode focus** qui
    estompe tout sauf le paragraphe lu.
14. **Lire la selection** : lit le passage selectionne dans l'article.
15. **Clic pour lire / mettre en pause** : pendant la lecture, un clic dans le
    texte met en pause ; en pause ou a l'arret, un clic reprend a partir du mot
    clique. Une selection de texte active n'est jamais detournee (le clic est
    ignore), pour que « Lire la selection » reste utilisable.

**Correctif (2026-10-04).** L'ancienne file « tous les segments d'un coup »
s'appuyait sur `speechSynthesis.speaking` / `paused`, qui ne se reinitialisent
pas de facon fiable apres `pause()` / `cancel()` (bogue Chromium) : « play »
apres pause appelait `resume()` sur une file vide et ne produisait aucun son.
La lecture enonce desormais **un segment a la fois** (chainage par `onend`) et
s'appuie sur une machine a etats propre (`idle | playing | paused`) ; `cancel()`
est suivi de `resume()` et d'un `speak()` au tour suivant, pour toujours
repartir.

**Correctif (2026-10-19). Un enonce annule ne doit plus parler.** `cancel()`
n'empeche pas Firefox de livrer encore `onend` pour l'enonce annule. Ce
gestionnaire perime chainait `index + 1` pendant que la nouvelle chaine
avancait : deux chaines s'entrelacaient, le lecteur **sautait et repetait des
passages entiers**, et speech-dispatcher annulait les requetes en vol (le serveur
Piper journalisait `BrokenPipeError`). Mesure sur une session reelle : 143
segments en 48 s, avec des phrases repetees. Le moteur porte maintenant une
**epoque** monotone, incrementee a chaque `cancel()` (`play`, `pause`,
`speakText`, `destroy`) ; tout gestionnaire dont l'epoque est perimee retourne
sans rien faire, donc une seule chaine reste active. Le wrapper verifie aussi le **code HTTP** de la reponse du serveur (`curl -s -w
'%{http_code}'`, corps journalise en cas d'echec), pour qu'une reponse d'erreur
ne soit jamais jouee comme un fichier WAV.

**Cause racine mesuree (2026-10-19) : les accents rendaient le morceau muet.**
La mesure propre a corrige la premiere lecture de cet incident. Le motif reel
opposait les morceaux **sans accent** (lus) aux morceaux **accentues** (muets) :
`« Ce »`, `« Un crochet. »`, `« D'abord. »` passaient ; toute phrase contenant
`é`, `è` ou `à` ne sortait pas. Cause : speech-dispatcher livre `$DATA` en
**Latin-1**, Python lit `sys.argv` avec `surrogateescape`, donc `é` (`0xE9`)
devient le surrogate isole `U+DCE9` ; Piper refuse de l'encoder en UTF-8 et le
serveur resident repondait `HTTP 500`. Le corps de cette erreur disait
`# channels not specified`, message de `wave` a la fermeture du WAV qui
**masquait** la vraie erreur (`'utf-8' codec can't encode character '\udce9'`).
Le repli binaire Piper recevait le meme texte et echouait pareil, donc le morceau
etait **entierement muet**. Un `end` precoce etait le symptome de cet echec
rapide, pas un defaut du navigateur.

Le wrapper normalise maintenant l'encodage **une seule fois**, avant de
construire le JSON : il recupere les octets d'origine
(`text.encode("utf-8", "surrogateescape")`) puis les redecode en UTF-8, avec
repli Latin-1 (un texte deja UTF-8 traverse sans alteration). Le serveur repare
also un surrogate recu malgre tout (`repair_surrogates`) et construit lui-meme
l'en-tete WAV, pour qu'une synthese vide echoue avec un message **veridique** au
lieu du message trompeur de `wave`. Mesure apres correctif : 10 morceaux sur 10
lus, accents compris. Garde durable : `scripts/test-piper-warm-server.py`
(`check_encoding` rejoue les surrogates Latin-1).

**Deuxieme defaut mesure (2026-10-19) : l'apostrophe arrive echappee.** Meme
apres le correctif d'encodage, la voix semblait non francaise : elle lisait
`d'autres` comme `d autres` et `l'agacement` comme `l agacement`. Les octets
recus par l'adaptateur montrent la cause : speech-dispatcher **echappe
l'apostrophe pour le shell** et l'echappement arrive **litteralement** au wrapper
(`l'\''agacement`, octets `6c 27 5c 27 27 61`). Piper phonemisait alors `l` +
pause + `agacement` au lieu de l'elision francaise (mesure : `EspeakPhonemizer`
donne `laɡasmˈɑ̃` pour `l'agacement`, mais `ˈɛl aɡasmɑ̃` pour `l'\''agacement`).
Le wrapper retablit desormais l'apostrophe **une seule fois**, avant tout autre
traitement (`quote + backslash + quote + quote` -> `quote`), ce qui couvre tous
les chemins (serveur resident, binaire, journal). Verifie de bout en bout via
`spd-say` : `l'agacement et d'autres, verification` arrive intact. Garde durable :
`check_apostrophe` dans `scripts/test-piper-warm-server.py` appelle l'adaptateur
installe avec la forme echappee et exige le texte retabli.

**Troisieme defaut mesure (2026-10-19) : la frontiere de phrase avalait le premier
mot.** Le lecteur terminait un bloc sur `... courant. La` et le suivant commencait
`psychanalyste ...` : le premier mot de chaque phrase etait colle au bloc precedent,
donc la phrase etait coupee en deux et le ton de la voix se reinitialisait au milieu
d'une phrase. Cause : `Intl.Segmenter` inclut l'espace final dans son segment, donc
sa frontiere pointe deja sur le premier caractere de la phrase suivante ; le recalage
inconditionnel sur l'espace suivant mangeait ce mot. Le recalage est desormais
conditionnel (seulement si la coupe tombe a l'interieur d'un jeton).

Le decoupage vise maintenant 360 caracteres (mediane des phrases du corpus : 94,
p90 : 219 ; 7,4 % depassent 240, 2,8 % depassent 360) et garde une phrase ENTIERE
jusqu'a 900 caracteres : Firefox et Piper ont ete mesures lisant plus de 1200
caracteres sans troncature. Au-dela, la coupe cherche une marque de proposition
(virgule, deux-points, tiret) SUIVIE D'UN ESPACE ; une virgule soudee dans un jeton
(`Katz,Mair`) n'est jamais une coupe. Un fragment sans lettre ou tres court est
fusionne dans un voisin, jamais supprime. Mesure apres correctif : 8 coupes sans
ponctuation sur 7 208 morceaux (contre 5 126 sur 11 525), et plus aucun morceau
sans lettre.

**Gel de Firefox (2026-10-19).** La sonde headless ne montre ni fuite (RSS stable
autour de 420 Mo) ni blocage du fil principal (latence max 0 ms), donc le gel n'est
pas dans le JavaScript de la page. La pile vocale pouvait en revanche bloquer : un
lecteur audio (`pw-play`) sans delai sur un peripherique occupe fige le module, et
speech-dispatcher attend dessus ; un enonce de 1 caractere (`«`) faisait aussi
repondre `empty synthesis` au serveur resident. Correctifs : chaque lecteur et le
binaire Piper sont bornes par `timeout`, et aucun morceau sans lettre n'est envoye.
Deux durcissements supplementaires : la carte des mots n'est plus reconstruite a
chaque `play()` (un `Range` par mot ; mesure 2026-10-19 : 2 480 mots par clic), et
`resume()` n'est appele que si la synthese est reellement en pause (appel connu
pour bloquer Firefox/Linux quand rien n'est en pause).

En complement, le moteur n'avance plus sur `onend` seul : il attend `onend`
**et** `speechSynthesis.speaking === false` (sonde de silence, plafond de 8 s),
et garde `estimateSpeechMs` comme chien de garde. C'est un durcissement contre
une vraie fin d'audio manquee, pas la cause du defaut ci-dessus.

**Preferences locales** (`localStorage`) : `nf-article-audio-prefs`
(`speed`, `voiceName`, `follow`, `shortcuts`, `lineFocus`, `pitch`, `volume`,
`fontSize`, `lineHeight`, `letterSpacing`, `theme`) et
`nf-article-audio-positions` (position de lecture par article).

### Integration (obligatoire pour activer le suivi)

Le corps de l'article porte l'attribut `data-audio-text-root` et le lecteur
recoit `trackSelector="[data-audio-text-root]"`. Sans cela, le lecteur reste un
lecteur simple (pas de surbrillance ni de clic-pour-reprendre).

### Degradation progressive

| Capacite                 | Sans elle                                            |
| ------------------------ | ---------------------------------------------------- |
| `CSS.highlights`         | pas de surbrillance ; lecture, clic et suivi restent |
| `onboundary`             | surbrillance par phrase au lieu du mot               |
| `caretPositionFromPoint` | repli sur les rectangles des mots                    |
| Aucun `speechSynthesis`  | le lecteur ne s'affiche pas                          |

## Vérification (matrice navigateurs)

`e2e/blog-audio.spec.ts` vérifie sur **chaque navigateur installé** (Chromium,
Firefox, WebKit, Chrome mobile, Safari mobile) que la note n'est pas la page
introuvable, qu'elle ne contient **aucun élément `<audio>` ni URL `/audio/blog/`**,
et que le lecteur affiche ses contrôles quand la synthèse est disponible.

```bash
pnpm dev --port 3955 &
PLAYWRIGHT_TEST_BASE_URL=http://127.0.0.1:3955 pnpm exec playwright test e2e/blog-audio.spec.ts \
  --project=chromium --project=firefox --project=webkit \
  --project=mobile-chrome --project=mobile-safari
```

WebKit exige des bibliothèques hôte sur Debian/Ubuntu :
`sudo apt-get install -y libevent-2.1-7t64 libavif16`. Les binaires Playwright
doivent correspondre à la version installée :
`pnpm exec playwright install firefox webkit`.

## Choix et qualité de la voix (2026-10-17)

Le lecteur ne prend plus la première voix qui correspond à la langue.
`lib/audio/voice-catalog.ts` classe les voix et en garde une liste courte :

- familles reconnues (`neural`, `espeak`, `unknown`), une voix neuronale passe
  avant une voix mécanique ;
- préférence régionale (`fr-ca`, `fr-fr`) puis locale, départage déterministe ;
- `curateVoices` plafonne le sélecteur : Firefox sous Linux expose des centaines
  de variantes espeak-ng (« French (France)+Edward », ...), et un `<select>` de
  306 options est un contrôle mort, pas un choix.

Quand la meilleure voix disponible est de la famille mécanique espeak-ng, le
lecteur affiche `audio.mechanicalVoice` : il informe sans bloquer, et indique
d'installer une voix neuronale puis de rouvrir le navigateur.

Côté poste (Linux), la chaîne complète est décrite dans
`scripts/install-piper-voices.sh` et diagnostiquée par
`scripts/check-speech-voices.sh`. Deux faits vérifiés le 2026-10-17 :

1. Firefox n'expose que le **module par défaut** de speech-dispatcher. Avec
   espeak-ng en défaut il liste **13 362 voix** (306 en français), toutes
   mécaniques ; Piper, déclaré dans un module non défaut, est **invisible**.
2. Piper rechargé à chaque morceau gelait Firefox (~26 s de CPU). Le serveur
   **résident** `scripts/piper-warm-server.py` charge le modèle une fois :
   mesuré à **32-70 ms** par phrase au lieu de ~1 400 ms. `--set-default` peut
   donc mettre Piper par défaut sans geler le navigateur.

**Après un changement de voix système, fermer et rouvrir Firefox** : il ne relit
la liste des voix qu'au démarrage.

**Le modèle nommé décide la langue, jamais le tag du navigateur (corrigé le
2026-10-19).** La conf `piper-generic.conf` ne passait que `$DATA` et `$RATE`, et
`piper-spd.sh` forçait `LANG_ARG=""` puis **re-devisait la langue de chaque
segment** par une heuristique accent/mots-outils. Mesuré sur les 11 434 segments
du blog : **530 (4,6 %) étaient classés `en` bien que français** (par exemple
`L'exploitation sexuelle : traiter l'enfant...`), et lus par `en_US-amy`, donc à
l'anglaise, avec des bascules de voix en pleine lecture. `GenericExecuteSynth`
transmet depuis `$LANGUAGE` et `$VOICE` (les variables que `sd_generic`
substitue, documentées par la communauté Piper).

**Mais se fier à `$LANGUAGE` a été une régression du même jour, corrigée dans la
foulée.** Firefox envoie `lang=en-US` tout en nommant la voix
`fr_FR-siwis-medium` : choisir le modèle par la langue chargeait donc `en_US-amy`
et faisait lire le français par une voix anglaise, alors même que la voix FR était
sélectionnée. C'est **le modèle nommé qui décide** : `piper-spd.sh` dérive `fr` ou
`en` du nom du modèle, `$LANGUAGE` ne sert que s'il n'y a aucune voix nommée, et
le serveur résident reçoit désormais la voix explicite (`find_named_model`) plutôt
qu'un simple code de langue. Côté page, `utterance.lang` garde la langue de
l'article et n'est plus écrasé par `voice.lang`, que Firefox peut rapporter de
façon identique pour toutes les voix speech-dispatcher. Preuves mesurées : le
journal `piper-spd.log` porte `voix=fr_FR-siwis-medium.onnx langue=fr
(lang_spd=en-US)`, et `/health` du serveur liste le modèle chargé par son nom
après un appel `language=en, voice=fr_FR-siwis-medium`. `check-speech-voices.sh`
appelle l'adaptateur avec ce désaccord et échoue s'il ne choisit pas le français ;
`test-piper-warm-server.py` verrouille `find_named_model` et la dérivation ;
`install-piper-voices.sh` vérifie la synthèse FR et EN et **redémarre** le serveur
résident, sans quoi une correction du serveur resterait sans effet.

### Vitesse de lecture : dependance a l'hote (corrige le 2026-10-17)

Le lecteur applique la vitesse a chaque enonce (`utterance.rate`). Tant que la
voix venait d'espeak-ng, le changement s'entendait. Depuis que Piper est le
module par defaut, le controle etait MORT, et cela ne se voyait qu'a l'oreille :
Firefox envoie bien un taux, mais le module `sd_generic` ne le transmettait pas.

Faits mesures sur ce poste : `spd-say -r -100 / 0 / 200` donnait 3,45 / 3,19 /
3,33 s, donc une duree CONSTANTE (et 200 etait refuse : la plage est -100..100).
La conf `piper-generic.conf` ne passait que `$DATA`. Deux pieges ont ete trouves en
corrigeant :

1. speech-dispatcher substitue `$RATE` comme FLOTTANT (`100.00`), pas comme
   entier. Un filtre qui n'acceptait que des chiffres et un moins rejetait le
   point decimal et ramenait tout a 0.
2. en locale francaise, `awk` ecrit `0,500`. Piper, comme `float()` cote serveur,
   attend un point : sans `LC_ALL=C`, la vitesse cassait de nouveau en silence.

Chaine corrigee : `$RATE` (-100..100) devient `length_scale = 2^(-RATE/100)`, borne
a 0.5..2.0, puis passe au serveur resident (`length_scale`) ou au repli binaire
(`--length_scale`). Preuve : le serveur rend 1,95 / 3,13 / 5,64 s pour 0.5 / 1.0 /
2.0, et `scripts/test-piper-warm-server.py` verrouille les quatre maillons. Sur une
autre machine, si la vitesse ne s'entend pas, la cause est cote HOTE (un module qui
ignore le taux), pas dans le lecteur.

## Voir aussi

- `.agents/skills/audio-articles/SKILL.md` (procédure transversale, NF-AUDIO-001)
- `ascent-legacy/docs/technical/audio-articles.md` (implémentation de référence)
- `lib/blog-reading.ts` (`markdownToPlainText` utilisé pour le texte de la note)
- `lib/audio/voice-catalog.ts` (classement et sélection des voix)
- `lib/audio/engine-ladder.ts` (quel moteur lit : système ou neuronal local)
- `lib/audio/neural-voice.ts` (téléchargement, cache, worker, inférence)
- `lib/audio/neural-speaker.ts` (backend de lecture pour le moteur partagé)
- `lib/audio/piper-worker.js` (worker Piper + ONNX Runtime, servi depuis `public/`)
- `lib/audio/synthesis-cache.ts` (cache audio persistant des morceaux déjà entendus)
- `scripts/fetch-audio-voices.mjs` (fournit et vérifie `public/audio-voices/`)
- `lib/audio/word-tracking.ts` (carte mot -> `Range`, clic et caret)
- `components/blog/blog-audio-player.tsx` (lecteur, contrôles avancés)

## Sources (fonctions du marché)

- Speechify, _Listening features_ et _Read Aloud_ (surbrillance synchronisée,
  reprendre à un mot, raccourcis), consulté le 2026-10-04.
- ElevenLabs, _ElevenReader_ / _What is a text reader_ (lecture focalisée,
  surbrillance du mot), consulté le 2026-10-04.
- Readwise, _Text-to-Speech_ (reprendre n'importe où, surligner en écoutant,
  gestes casque), consulté le 2026-10-04.
- Microsoft, _Immersive Reader / Read Aloud_ (surbrillance mot à mot, vitesse),
  consulté le 2026-10-04.
- NaturalReader, _Reading Aids and Navigation_ (Click-to-Read, hotkeys, menu au
  clic), consulté le 2026-10-04.
- Voice Dream, _Reader Feature List_ (rythme/voix à la volée, minuteur), consulté
  le 2026-10-04.
