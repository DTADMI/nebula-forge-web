# Licence copyleft : décision, obligations, ce qui reste

**Date** : 2026-11-30 · **Périmètre** : `nebula-forge-web` et `souche`
**Décision** : **AGPL-3.0-or-later** pour le code des deux dépôts.

## Pourquoi le copyleft, et pourquoi l'AGPL

Le produit est du logiciel **servi par un réseau** : `/cartographie` et `/souche`
exécutent le moteur dans le navigateur de la personne qui visite. Une licence
permissive (MIT, Apache-2.0) autoriserait quelqu'un à reprendre le moteur, à le
fermer et à le vendre comme service. La GPL-3.0 fermerait la distribution, mais
laisserait la porte ouverte au service : c'est le trou que la section 13 de
l'AGPL bouche, en exigeant que la source soit **offerte aux utilisateurs du
réseau**, même sans distribution de binaire.

Texte de référence, ouvert et vérifié le 2026-11-30 :
<https://www.gnu.org/licenses/agpl-3.0.txt> (34 523 octets,
sha256 `0d96a4ff68ad6d4b6f1f30f713b18d5184912ba8dd389f86aa7710db079abcb0`).
La section 13 y est explicite : si le programme modifié est utilisé par un
réseau, il faut « offrir à tous les utilisateurs qui interagissent avec lui par
un réseau l'occasion de recevoir la source correspondante ».

## Alternatives examinées

| Licence | Ce qu'elle donne | Pourquoi écartée |
| --- | --- | --- |
| MIT | Réutilisation maximale | Ferme la porte à rien : un concurrent peut fermer le moteur et le vendre en service |
| Apache-2.0 | Comme MIT, plus une clause brevets | Même trou du service ; le bénéfice brevets ne concerne pas ce produit |
| GPL-3.0 | Copyleft de distribution | Le service en ligne n'est pas une distribution : le moteur pourrait être servi sans que la source suive |
| LGPL-3.0 | Copyleft faible sur la bibliothèque | Pensée pour lier une bibliothèque à du code non libre : ce n'est pas la situation |
| MPL-2.0 | Copyleft fichier par fichier | Ne protège pas l'ensemble : un assemblage de fichiers MPL peut être refermé autour |
| **AGPL-3.0** | Copyleft de distribution **et** de réseau | **Retenue** : c'est la seule qui couvre le mode de mise à disposition réel |

## Obligations, et comment elles sont tenues ici

| Obligation | Mise en œuvre |
| --- | --- |
| Texte de la licence livré | `LICENSE` (texte officiel, non modifié) à la racine des deux dépôts |
| Identifiant lisible par les outils | `"license": "AGPL-3.0-or-later"` dans les deux `package.json` |
| Offre de source aux utilisateurs du réseau (section 13) | page **`/code`** : ce qui est couvert, la raison de la clause, et un courriel de demande d'archive ; lien dans le pied de page |
| La copie hérite de la licence | `lib/souche/MANIFEST.json` porte `license`, **écrit par le générateur de dérive** : posé à la main, il dériverait au premier `--update` |
| Provenance des contributions | « entrant = sortant » : une contribution envoyée entre sous la même licence |

## Ce qui n'est pas couvert

Le **contenu éditorial** (articles du blogue, images, textes de fiction) et les
**marques et logos** ne sont pas du logiciel : ils restent sous droit d'auteur du
studio. Une licence de code n'accorde pas de droit sur un article, et l'inverse
est vrai aussi.

## Ce qui reste à faire, et pourquoi je ne l'ai pas fait

Le dépôt vit sur **Forgejo** (`forgejo:nebula-forge/nebula-forge-web.git`), un
hôte qui n'est pas public aujourd'hui. Or une offre de source **accessible** est
ce que la section 13 demande : une adresse qui ne répond pas n'est pas une offre.
Deux remèdes, dans cet ordre :

1. **Publier un miroir public** (Forgejo public, GitHub ou GitLab) et mettre
   l'adresse dans `/code`. C'est une action de direction, pas de développement :
   elle engage un compte et une visibilité.
2. En attendant, l'offre par **courriel** sur `/code` est conforme (la section 13
   accepte une offre d'accès équivalent), et elle a l'avantage de nommer une
   personne responsable.

## Vérification

`tests/unit/licence-pwa.test.ts` échoue si le fichier `LICENSE` disparaît ou
change de version, si `package.json` perd l'identifiant SPDX, si le pied de page
perd le lien `/code`, si la page d'offre perd la mention de la clause réseau, ou
si le manifeste de la copie perd sa licence.
