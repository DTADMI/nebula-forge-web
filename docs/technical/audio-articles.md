# Lecture audio des notes de blog

**Propriétaire** : Nebula Forge / darke.000 · **Dernière mise à jour** : 2026-10-03

## Objectif

Offrir une version audio de chaque note, **au début de l'article, à la vitesse
choisie**. Aucun autoplay, aucun pistage, l'audio reste une option et le texte
demeure la source de vérité (priorité absolue : ne jamais faire le mal).

La direction retenue est la **synthèse vocale du navigateur**, pas
l'enregistrement de fichiers. Elle applique le skill transversal
`.agents/skills/audio-articles/SKILL.md` (NF-AUDIO-001), dont l'implémentation de
référence pré-générée vit dans `ascent-legacy` (stockage Supabase).

## État dans NFW

| Élément | État |
| --- | --- |
| Lecteur accessible en tête de note | ✅ `components/blog/blog-audio-player.tsx` |
| Synthèse vocale du navigateur (moteur principal) | ✅ aucune génération, aucun fichier |
| Vitesse de lecture (0,75× à 2×) | ✅ `utterance.rate`, persistée par note et entre les notes |
| Sélection de la voix | ✅ voix filtrées par langue, « automatique » par défaut |
| Avancement | ✅ segment courant sur le nombre total de segments |
| Préférences (vitesse + voix) | ✅ `localStorage` (`nfw-blog-audio-prefs`) |
| Fichier pré-généré (optionnel) | ⏳ supporté si `src` fourni par un manifeste, non activé |
| Génération Piper + ffmpeg | ⏳ script optionnel, non utilisé par défaut (voir plus bas) |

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
  n'expose pas de `currentTime`. Le lecteur découpe la note en **segments** de
  moins de 180 caractères (Chrome tronque les énoncés trop longs) et affiche
  l'avancement `segment / total`.
- **Chaque segment émet `onstart`, `onend`, `onboundary`, `onerror`.** Un
  `cancel()` déclenche `onerror` avec `interrupted` ou `canceled` : ces cas sont
  ignorés pour ne pas afficher une fausse erreur.
- **Un geste utilisateur est requis pour démarrer** (iOS notamment) : c'est
  pourquoi il n'y a pas d'autoplay.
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

`components/blog/blog-audio-player.tsx`, client, sans dépendance UI lourde.

- Props : `src`, `text`, `title`, `lang`, `durationSeconds`, `speeds`,
  `downloadFileName`.
- Mode synthèse : découpage en segments, pause/reprise, vitesse, choix de voix,
  avancement. Mode fichier (si `src`) : position, avance/recule de 15 s, son,
  téléchargement.
- Aucun autoplay, aucune requête réseau en mode synthèse.

## Génération pré-générée (optionnelle, non activée)

Le script `scripts/audio/generate-blog-audio.mjs` reste disponible si un
stockage objet est un jour retenu :

```bash
pnpm audio:dry-run     # liste ce qui serait généré, sans rien écrire
pnpm audio:generate    # nécessite Piper + ffmpeg + NFW_PIPER_VOICE
```

Il produit `public/audio/blog/<slug>.<langue>.<hash>.mp3` et
`lib/blog-audio.generated.ts` (cache SHA-256 pour ignorer les notes inchangées).
Les MP3 ne sont pas commités (`.gitignore`). Aucun hook n'est branché : le
lecteur préfère un fichier seulement s'il en existe un dans le manifeste.

## Accessibilité

- Contrôles natifs (`button`, `range`, `select`) : clavier et lecteurs d'écran.
- Le lecteur est une région nommée ; chaque contrôle a un nom accessible.
- La vitesse et la voix sont des contrôles de premier plan.
- Une erreur s'affiche en `role="alert"` ; jamais de bouton mort silencieux.
- `prefers-reduced-motion` respecté (aucune animation propre au lecteur).

## Vérification

- `pnpm typecheck && pnpm test` : test unitaire de `markdownToPlainText`.
- Manuellement : ouvrir une note, lancer la lecture, changer la vitesse et la
  voix, vérifier la persistance après rechargement, mettre en pause/reprendre.

## Voir aussi

- `.agents/skills/audio-articles/SKILL.md` (procédure transversale, NF-AUDIO-001)
- `ascent-legacy/docs/technical/audio-articles.md` (pré-généré, Supabase)
- `voxforge/` (Piper, si l'on revient au pré-généré)
- `.agents/skills/ai-cost-optimization/SKILL.md` (routage et budgets)
