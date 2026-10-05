# Lecture audio des notes de blog

**Propriétaire** : Nebula Forge / darke.000 · **Dernière mise à jour** : 2026-10-03

## Objectif

Offrir une version audio de chaque note, **au début de l'article, à la vitesse
choisie**. Aucun autoplay, aucun pistage : l'audio reste une option et le texte
demeure la source de vérité (priorité absolue : ne jamais faire le mal).

La direction retenue est la **synthèse vocale du navigateur**, **sans aucun
fichier ni stockage**. NFW applique le skill transversal
`.agents/skills/audio-articles/SKILL.md` (NF-AUDIO-001) et utilise le **composant
canonique** copié depuis `ascent-legacy`.

## État dans NFW

| Élément | État |
| --- | --- |
| Lecteur accessible en tête de note | ✅ `components/blog/blog-audio-player.tsx` |
| Synthèse vocale du navigateur (seul moteur) | ✅ aucune génération, aucun fichier, aucun stockage |
| Vitesse de lecture (0,75× à 2×) | ✅ `utterance.rate`, préférence conservée localement |
| Sélection de la voix | ✅ voix filtrées par langue |
| Avancement | ✅ segment courant sur le nombre total de segments |
| Navigation | ✅ phrase précédente / phrase suivante |
| Préférences (vitesse + voix) | ✅ `localStorage` (`nf-article-audio-prefs`) |
| Fichier pré-généré | ❌ retiré (coût de stockage non justifié) |
| Matrice navigateurs (Chromium, Firefox, WebKit, mobile) | ✅ `e2e/blog-audio.spec.ts` |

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
- **Chaque segment émet `onstart`, `onend`, `onboundary`, `onerror`.** Un
  `cancel()` déclenche `onerror` avec `interrupted` ou `canceled` : ces cas sont
  ignorés pour ne pas afficher une fausse erreur.
- **Un geste utilisateur est requis pour démarrer** (iOS notamment) : d'où
  l'absence d'autoplay.
- **La lecture s'arrête si l'on quitte la page** ; à la fin du dernier segment,
  le lecteur repasse en pause.

**Confidentialité.** Le moteur vocal n'est pas choisi explicitement par NFW : le
navigateur utilise la voix disponible. Quand une voix locale existe, elle est
préférée ; sinon, une voix réseau du navigateur peut être employée. Aucun texte
n'est envoyé à un service tiers géré par NFW.

## Pourquoi la synthèse plutôt que des fichiers

- **Rien à générer, rien à héberger.** NFW est statique, sans base ni stockage
  objet : la synthèse supprime entièrement la question du stockage.
- **Jamais périmé.** Toute correction de texte est lue immédiatement, alors qu'un
  fichier pré-généré doit être régénéré à chaque modification.
- **Coût nul et vie privée.** Aucun appel payant, aucun enregistrement conservé.
- **Le lecteur garde le choix.** La vitesse et la voix sont ajustables, ce qu'un
  fichier fixe ne permet pas au-delà du `playbackRate`.

## Composant

`components/blog/blog-audio-player.tsx`, client, **sans dépendance UI** (boutons
HTML natifs + Tailwind) pour rester copiable partout. Props :

| Prop | Rôle |
| --- | --- |
| `text` | Texte brut de la note ; rien ne s'affiche si vide |
| `lang` | `fr` ou `en`, pour choisir une voix correspondante |
| `title` | Libellé visible |
| `speeds` | Vitesses, par défaut `0,75 / 1 / 1,25 / 1,5 / 2` |
| `labels` | Remplacement de chaque libellé (i18n) |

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

| Fonction | Qui l'offre | NFW |
| --- | --- | --- |
| Surbrillance du mot lu, synchronisee | Speechify, ElevenReader, Immersive Reader | ✅ API Custom Highlight |
| Reprendre la lecture en cliquant un mot | NaturalReader (Click-to-Read), Readwise (seek), Speechify | ✅ clic sur un mot du texte |
| Raccourcis clavier (espace, fleches, vitesse) | NaturalReader, Immersive Reader | ✅ Espace, ← →, ↑ ↓, F, Debut, Echap |
| Suivi du defilement (viewport) activable | Readwise (start from scroll), Immersive Reader | ✅ bouton, desactivable et memorise |
| Saut de phrase avant/arriere | Voice Dream, Readwise | ✅ deja present |
| Vitesse et voix memorisees | Voice Dream, NaturalReader | ✅ deja present (+ suivi, raccourcis) |
| Avancement / progression | Readwise, ElevenReader | ✅ segment courant / total |
| Menu au clic (Lire, Copier, Surligner, Traduire) | NaturalReader | ❌ hors perimetre (pas de notes en base) |
| Minuteur de sommeil | Voice Dream | ❌ possible plus tard |
| Focus ligne / ligne de lecture | Immersive Reader | ❌ possible plus tard (masque) |
| Gestes casque (AirPods) | Readwise | ❌ depend de la plateforme |
| Playlists / file de lecture | Voice Dream | ❌ hors perimetre NFW |

### Implementation (NFW)

Quatre fonctions ont ete ajoutees au lecteur, **sans stockage** et **sans
mutation du DOM** :

1. **Surbrillance du mot en cours.** `SpeechSynthesisUtterance.onboundary`
   rapporte un index de caractere ; on le traduit en index de mot (meme regle
   `\S+`), puis on peint un `Range` avec l'API **CSS Custom Highlight**
   (`::highlight(nf-audio-word)`). Le DOM de l'article n'est jamais modifie. Ou
   l'API n'existe pas, la surbrillance est absente mais la lecture continue.
   Quand `onboundary` ne se declenche pas (Firefox, Safari), on surligne la
   **phrase** entiere : le suivi reste utile.
2. **Reprendre au clic sur un mot.** Un `Range` est construit pour chaque mot du
   corps de l'article (`lib/audio/word-tracking.ts`) ; un clic sous le curseur
   est converti en index de mot (`caretPositionFromPoint` / `caretRangeFromPoint`,
   repli sur les rectangles), puis la lecture reprend au mot clique (le premier
   enonce est tronque a partir de ce mot).
3. **Raccourcis clavier.** Espace (lecture/pause), ← → (phrase precedente/
   suivante), ↑ ↓ (vitesse), F (suivi), Debut (recommencer), Echap (arreter).
   Ignores dans les champs de saisie et avec un modificateur. Activables ou non.
4. **Suivi du defilement.** Si active, la page defile vers le mot lu seulement
   quand il sort du viewport (`block: center`), en respectant
   `prefers-reduced-motion`.
5. **Reprise de la position.** La position (segment + mot) est memorisee par
   article sous `nf-article-audio-positions` ; a la reouverture, le lecteur
   repart de la (sans autoplay) et le curseur affiche l'endroit.
6. **Avance rapide.** Un curseur (`input[type=range]`) couvre les segments : on
   se deplace dans tout l'article ; si la lecture est active, elle reprend au
   point choisi.

**Correctif (2026-10-04).** L'ancienne file « tous les segments d'un coup »
s'appuyait sur `speechSynthesis.speaking` / `paused`, qui ne se reinitialisent
pas de facon fiable apres `pause()` / `cancel()` (bogue Chromium) : « play »
apres pause appelait `resume()` sur une file vide et ne produisait aucun son.
La lecture enonce desormais **un segment a la fois** (chainage par `onend`) et
s'appuie sur une machine a etats propre (`idle | playing | paused`) ; `cancel()`
est suivi de `resume()` et d'un `speak()` au tour suivant, pour toujours
repartir.

**Preferences locales** (`localStorage`) : `nf-article-audio-prefs`
(`speed`, `voiceName`, `follow`, `shortcuts`) et `nf-article-audio-positions`
(position de lecture par article).

### Integration (obligatoire pour activer le suivi)

Le corps de l'article porte l'attribut `data-audio-text-root` et le lecteur
recoit `trackSelector="[data-audio-text-root]"`. Sans cela, le lecteur reste un
lecteur simple (pas de surbrillance ni de clic-pour-reprendre).

### Degradation progressive

| Capacite | Sans elle |
| --- | --- |
| `CSS.highlights` | pas de surbrillance ; lecture, clic et suivi restent |
| `onboundary` | surbrillance par phrase au lieu du mot |
| `caretPositionFromPoint` | repli sur les rectangles des mots |
| Aucun `speechSynthesis` | le lecteur ne s'affiche pas |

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

## Voir aussi

- `.agents/skills/audio-articles/SKILL.md` (procédure transversale, NF-AUDIO-001)
- `ascent-legacy/docs/technical/audio-articles.md` (implémentation de référence)
- `lib/blog-reading.ts` (`markdownToPlainText` utilisé pour le texte de la note)
- `lib/audio/word-tracking.ts` (carte mot -> `Range`, clic et caret)
- `components/blog/blog-audio-player.tsx` (lecteur, contrôles avancés)

## Sources (fonctions du marché)

- Speechify, *Listening features* et *Read Aloud* (surbrillance synchronisée,
  reprendre à un mot, raccourcis), consulté le 2026-10-04.
- ElevenLabs, *ElevenReader* / *What is a text reader* (lecture focalisée,
  surbrillance du mot), consulté le 2026-10-04.
- Readwise, *Text-to-Speech* (reprendre n'importe où, surligner en écoutant,
  gestes casque), consulté le 2026-10-04.
- Microsoft, *Immersive Reader / Read Aloud* (surbrillance mot à mot, vitesse),
  consulté le 2026-10-04.
- NaturalReader, *Reading Aids and Navigation* (Click-to-Read, hotkeys, menu au
  clic), consulté le 2026-10-04.
- Voice Dream, *Reader Feature List* (rythme/voix à la volée, minuteur), consulté
  le 2026-10-04.
