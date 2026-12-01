# Cartographie : chantiers validés le 2026-11-30

Trois décisions de direction, et ce qu'elles exigent. Ce document existe pour
qu'une passe suivante n'ait pas à redemander les arbitrages.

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

## Ordre de travail

1. Chemins de lien (le défaut actuel : le bouton lie les deux premières
   personnes, ce qui est faux tant que personne n'a choisi).
2. Étiquettes (l'information perdue est la plus visible).
3. Clavier et table par distance.
