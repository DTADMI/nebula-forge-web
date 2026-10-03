# Lecture audio des notes de blog

**Propriétaire** : Nebula Forge / darke.000 · **Dernière mise à jour** : 2026-10-03

## Objectif

Offrir une version audio de chaque note, **au début de l'article, à la vitesse
choisie**. Le lecteur doit pouvoir écouter sans autoplay, sans pistage, et sans
que le texte cesse d'être la source de vérité (priorité absolue : ne jamais faire
le mal, l'audio est une option, jamais un substitut).

Cette fonctionnalité applique le skill transversal `.agents/skills/audio-articles/SKILL.md`
(NF-AUDIO-001), dont l'implémentation de référence est dans `ascent-legacy`.

## État dans NFW

| Élément | État |
| --- | --- |
| Lecteur accessible en tête de note | ✅ `components/blog/blog-audio-player.tsx` |
| Vitesse de lecture (0,75× à 2×) | ✅ `playbackRate` (fichier) et `utterance.rate` (synthèse vocale) |
| Repli synthèse vocale du navigateur | ✅ audio disponible immédiatement, sans outil TTS |
| Génération Piper + ffmpeg incrémentale | ✅ `scripts/audio/generate-blog-audio.mjs` |
| Cache par empreinte SHA-256 du texte | ✅ une note inchangée est ignorée |
| Hook avant push | ✅ `.githooks/pre-push` (avertissement non bloquant) |
| Fichiers MP3 commités | ❌ volontairement non (voir la contrainte ci-dessous) |

### La contrainte de stockage

NFW est un site **statique, sans base de données ni stockage objet**. Deux options
seulement permettent de diffuser un MP3 pré-généré :

1. le **committer** : exclu, 85 notes × 2 langues représentent des centaines de Mo,
   et le skill interdit de versionner l'audio généré ;
2. l'héberger hors du dépôt : c'est la voie à choisir, mais elle exige un bucket
   (Supabase Storage, Vercel Blob, ...) et donc une décision de service.

En attendant cette décision, le lecteur **fonctionne déjà** partout grâce à la
**synthèse vocale du navigateur** (`SpeechSynthesis`), qui lit le texte de la note.
Le script pré-généré est prêt: dès qu'un bucket est retenu, on exécute
`pnpm audio:generate`, on commite `lib/blog-audio.generated.ts` (et non les MP3),
et le lecteur préfère automatiquement le fichier quand il existe.

## Composant

`components/blog/blog-audio-player.tsx`, client, sans dépendance UI lourde.

- Props : `src`, `text`, `title`, `lang`, `durationSeconds`, `speeds`,
  `downloadFileName`.
- Si `src` existe : lecture de fichier (pause, avance/recule de 15 s, position,
  vitesse, son, téléchargement).
- Sinon : synthèse vocale par phrases (limite des navigateurs), pause/reprise,
  vitesse.
- Le `<audio>` est la source de vérité ; React ne fait que refléter son état.
- Aucun autoplay, aucune requête réseau en mode synthèse.

## Génération

```bash
pnpm audio:dry-run     # liste ce qui serait généré, sans rien écrire
pnpm audio:generate    # génère (nécessite Piper + ffmpeg + NFW_PIPER_VOICE)
```

Chaîne : Markdown de la note → texte brut → `sha256(voice + langue + texte)` →
Piper (WAV) → ffmpeg (MP3 mono 96 kbit/s) → durée → `public/audio/blog/<slug>.<langue>.<hash>.mp3`
→ `lib/blog-audio.generated.ts`.

La génération reste **hors du build web** : Vercel n'a jamais besoin de Piper ni
de ffmpeg. Une note modifiée produit un nouvel objet, l'ancien est supprimé.

## Rafraîchissement au push

`.githooks/pre-push` lance `pnpm audio:dry-run` et affiche un avertissement
**non bloquant** si des notes n'ont pas d'audio à jour. Il ne bloque jamais un push
et ne fait rien sur une machine sans Piper/ffmpeg. Quand un bucket sera en place,
l'étape deviendra mutante (`pnpm audio:generate`) avant le commit.

## Accessibilité

- Contrôles natifs (`button`, `range`, `select`) : clavier et lecteurs d'écran.
- Le lecteur est une région nommée (`aria-label`), chaque contrôle a un nom.
- La vitesse est un contrôle de premier plan, pas un bonus.
- Une erreur s'affiche en `role="alert"` ; jamais de bouton mort silencieux.
- `prefers-reduced-motion` respecté (aucune animation propre au lecteur).

## Vérification

- `pnpm typecheck && pnpm test` : test unitaire de `markdownToPlainText`.
- `pnpm audio:dry-run` doit scanner 170 fichiers (85 notes × 2 langues).
- Manuellement : ouvrir une note, vérifier le lecteur en tête d'article, changer la
  vitesse, lancer puis mettre en pause.

## Voir aussi

- `.agents/skills/audio-articles/SKILL.md` (procédure transversale, NF-AUDIO-001)
- `ascent-legacy/docs/technical/audio-articles.md` (implémentation de référence, Supabase)
- `voxforge/` (installation Piper et voix)
- `.agents/skills/ai-cost-optimization/SKILL.md` (routage et budgets)
