# Cartographie : chantiers validés le 2026-11-30

Trois décisions de direction, et ce qu'elles exigeaient. **Les trois sont
livrées** (commits `089d8c1`, `42f83c8`, `cc1854c`) ; le document garde les
critères, parce qu'un critère écrit est ce qui permet de dire « livré » sans se
contenter d'une impression.

## 1. Relier deux personnes : les quatre chemins

**Décision.** Tous les chemins, pas un. Une fonctionnalité doit être atteignable
de deux façons (NF-UX-ACCESS-002), et ici chacune répond à un usage différent.

| Chemin | Ce qu'il sert | Critère d'acceptation |
| --- | --- | --- |
| Glisser d'un nœud à un autre, en mode « relier » | le geste direct, sur la toile | un mode visible (bouton, raccourci `r`, infobulle, entrée d'aide) ; pendant le geste, la source est signalée ; au relâchement sur une autre personne, un lien est créé et sélectionné ; sur le vide, rien n'est créé et le message le dit |
| Deux clics : source, puis cible | le même geste sans glisser (tactile, tremblement) | le premier clic marque la source (anneau + message), le second crée le lien ; `Échap` annule |
| Liste « relier à » dans le panneau de détails | le chemin sans canvas, donc clavier et lecteur d'écran | une liste des autres personnes, un bouton par personne, annonce du résultat en `role="status"` |
| Deux sélecteurs dans l'éditeur | le chemin de contrôle, quand on sait déjà qui relie qui | deux `select` et un bouton, remplaçant le bouton actuel qui lie les deux premières personnes |

**Garde commune** : un test qui crée un lien par le chemin clavier et vérifie
qu'il apparaît dans le tableau et dans l'export ; le plafond `relations.hard`
reste respecté et son refus est nommé.

## 2. Accessibilité de la toile : les deux premiers chemins

| Chemin | Critère d'acceptation |
| --- | --- |
| Flèches pour déplacer le nœud sélectionné | le nœud se déplace d'un pas fixe, la position est annoncée (`role="status"`), et le déplacement survit au recalcul de disposition |
| Table triée par distance au nœud sélectionné | une colonne « distance » et un tri explicite, recalculé quand la sélection change ; aucune description en prose (elle vieillit mal et personne ne la maintient) |

## 3. Étiquettes en collision

**Décision.** L'effacement reste le dernier recours, mais il n'est plus la
première réponse.

- candidats bornés par étiquette (dessous, dessus, droite, gauche), avec priorité
  (sélection, degré, ordre de lecture) ;
- **trait de rappel** quand l'étiquette s'éloigne de son nœud, pour qu'une
  étiquette décalée ne désigne jamais le mauvais nœud ;
- **étiquettes au survol** pour ce qui a été effacé : l'information reste
  atteignable ;
- indication visuelle que l'élément survolé offre une action (curseur, halo) ;
- **mesure** : un script qui rend un document de 200 personnes et rapporte le
  taux d'étiquettes posées, effacées et décalées ;
- **test** de non-chevauchement : deux étiquettes posées ne se recouvrent pas,
  et une étiquette décalée porte son trait.

## État livré

| Chantier | Ce qui existe maintenant | Preuve |
| --- | --- | --- |
| Relier deux personnes | mode « relier » sur la toile (glisser **et** deux clics par le même chemin, annulation au vide et par Échap), liste « Relier à » dans le panneau de détails, sélecteurs de l'éditeur | `e2e/cartographie.spec.ts` : le lien est créé **et** visible dans les données |
| Déplacement au clavier | flèches en mode placement (8 px, 40 avec Maj), annonce dans une région live | e2e : la position est annoncée |
| Lecture par distance | section « Distances depuis X », triée, en paires nom/valeur donc sans défilement horizontal | `tests/unit/cartographie-distances.test.ts` (tri, départage, absence d'origine) et e2e |
| Étiquettes | quatre ancrages, trait de rappel, survol qui montre un nom effacé, halo et curseur | `tests/unit/cartographie-labels-measure.test.ts` : non-chevauchement, cliquet, et la mesure ci-dessous |

**Mesure du 2026-11-30, 200 personnes** : **19 étiquettes posées (9,5 %)**, 18
décalées, 181 effacées. Le taux est bas parce que les étiquettes sont larges et la
disposition dense ; il est désormais visible et gardé par un cliquet, alors qu'il
était invisible. Le levier suivant n'est pas le placement mais la largeur du
libellé, et la troncature reste refusée (un nom tronqué se lit comme un autre nom).

### Ce qui reste ouvert ici

Aucun des trois chantiers. Ce qui reste est ailleurs : le plafond du visualiseur
de Velvet Galaxy (suivi dans son plan), le Web Worker du laboratoire (seuil de
16 ms) et la PWA de la coquille Vite de `souche`.
