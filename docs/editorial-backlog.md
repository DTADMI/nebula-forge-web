# Registre editorial : sujets d'articles NFW demandes, et leur etat

**Proprietaire :** Editorial NFW
**Derniere mise a jour :** 2026-11-12

## Pourquoi ce fichier

Des sujets d'article sont demandes **en passant**, au milieu d'une session de travail sur
autre chose, avec la formule « on devrait ecrire un article NFW la-dessus plus tard ». Un
sujet note dans une conversation est un sujet perdu : la session se termine, le contexte
n'est pas rejoue, et personne ne sait plus ce qui a ete demande ni pourquoi. Ce registre
est la meme reponse que `blog-verification-backlog.md` (les affirmations a verifier) et que
`blog-style-backlog.md` (la voix des notes) : **une file tenue dans un document, avec un
etat qu'on peut verifier**.

Ce registre ne remplace pas les deux autres : il suit des **sujets**, pas des affirmations
ni des tics de style.

## La regle qui rend l'etat verifiable

- Un sujet est `a ecrire`, `en cours` ou `ecrit`.
- Un sujet `ecrit` **nomme son slug**, et le slug doit resoudre :

  ```bash
  cd nebula-forge-web && for s in <slugs>; do test -f "content/blog/$s.md" || echo "MANQUANT: $s"; done
  ```

  Une ligne qui dit « ecrit » et dont le fichier n'existe pas est pire qu'une ligne
  manquante : elle ferme la question sans avoir ecrit l'article.

## En attente (demandes du 2026-11-11, session « HPMOR sequel »)

| Id | Sujet | Pourquoi | Matiere deja rassemblee | Etat |
| --- | --- | --- | --- | --- |
| `scene-empruntee-critique` | **L'emprunt critique** : rejouer une oeuvre populaire (film, serie, anime, roman) pour la critiquer de l'interieur, sans cours magistral | la demande vient d'une force identifiee dans HPMOR (la piece *The Tragedy of Light*, qui est *Death Note* transpose, critiquee par Lucius sur la representation de l'intelligence) et de son utilite pour porter un point de vue materialiste, decolonial, anti-imperial et antiraciste sans exposé | `docs/creative/hpmor-sequel/32-the-borrowed-scene.md` : l'anatomie en cinq conditions, les six modes, la methode en sept etapes, dix oeuvres avec leur transposition et leur critique, les anti-patrons, la regle de droits | **a ecrire** |
| `enfants-prodiges-syndrome` | **Le syndrome de l'ex-enfant prodige** : ce que devient un enfant dont l'intelligence a ete sa seule identite | la demande est nee en construisant l'arc emotionnel de Harry et Hermione : l'effet grand poisson / petit etang est documente, mais la sortie de l'enfance (identite fusionnee a la reussite, choix des problemes pour proteger le don) ne l'est pas, et c'est un sujet vecu qui merite une note | `docs/creative/hpmor-sequel/07-emotional-arc.md` §12 (Sampson et Laub, l'effet grand poisson / petit etang, le developpement asynchrone) | **a ecrire** |

## Deja ecrits (et verifies par leur slug)

Les cinq sujets demandes lors d'une passe precedente sont ecrits ; ils sont listes ici pour
que la file ne les redemande pas, ce qui est le defaut propre a une file non tenue.

| Sujet | Slug |
| --- | --- |
| La critique de Harry Potter, et ce que HPMOR et *The Magicians* y repondent | `harry-potter-critique-hpmor-magicians-reponses` |
| Le mythe des leaders et des figures messianiques | `mythe-leaders-figures-messianiques-mouvements-sociaux` |
| La rarete artificielle et la penurie fabriquee | `mythe-raretescarcity-penurie-artificielle-capitalisme` |
| Les mythes esthetiques : souffrance, art et beaute | `mythes-esthetiques-souffrance-art-beaute` |
| La police, le jaywalking et le controle du capital | `police-jaywalking-controle-capital` |

## Comment un sujet arrive ici

1. La demande est citee avec sa **date** et la **session** ou elle a ete faite.
2. La **matiere deja rassemblee** est nommee : un fichier qui contient la recherche, les
   sources ouvertes, ou l'analyse. Un sujet sans matiere est un voeu.
3. Le slug est ecrit au moment ou l'article est ecrit, pas avant : un slug choisi trop tot
   fige un angle qui n'est pas encore trouve.
