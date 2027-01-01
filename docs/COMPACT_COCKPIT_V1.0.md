# Standard UI — Cockpit compact V1.0

Validation du pilote : Kobe [#64](https://github.com/bryantoualy-del/Kobe/pull/64), fusion `da3d35e6c2f2cadbe976edfd707a8b15b544fe86` ; JDS Rufus [#48](https://github.com/bryantoualy-del/Rufus/pull/48). Généralisation autorisée le 01/01/2027. Le présent document complète UI-06 et DS-CAR ; il ne change ni les règles de jeu, ni les contrats d'Encounter.

## CC-01 — cockpit et navigation

- Barre de tour compacte, immédiatement suivie de la navigation principale pleine largeur (Combat, Sorts & pouvoirs, Social, Journal, Groupe ; RPG Connect à droite). Sous-sections propres au personnage. Cor de Nans sous Sorts & pouvoirs.
- Économiser la hauteur par des marges et bordures sobres, sans masquer les commandes critiques, les contrôles de correction manuelle, la concentration ou les résolutions en attente.
- Conserver les palettes et assets propres à chaque personnage. Pictogrammes communs, réaction magenta #E879F9, cibles tactiles idéalement 44 × 44 px.
- États et effets : un accès permanent à une fenêtre de sélection ; Bénédiction et Aura décochées dans une session neuve, effets reçus et préférences persistantes conservés.

## CC-02 — Réaction et repos

- Réaction : menu ancré, opportunités et capacités natives pertinentes, dépense ou restitution manuelle conforme à l'autorité du mode ; pas de bouton d'opportunité redondant.
- Repos : menu ancré « Repos court », « Repos long », pictogrammes et confirmation ciblée dans le menu, aucune description de règle dans la sélection. Les recharges restent natives. Les éventuels sélecteurs de ressources exigés par le personnage sont conservés.
- FX : activés par défaut, préférences Cinématiques / Discrètes / Désactivées dans RPG Connect, respect du mouvement réduit et adaptation matérielle si disponible. Les retours de résolution ne disparaissent jamais avec les FX.

## CC-03 — Jet de sauvegarde volontaire (bandeau DS-CAR)

- Tap simple : résultat du d20 lancé directement, sans formulaire préalable. Appui long : Normal / Avantage / Désavantage pour ce jet ; prochain tap normal, effets de règles natifs conservés.
- Aura active : inclure +4 dans le total et l'identifier en doré. Zéphyr garde son Aura propre intégrée une seule fois.
- Bénédiction active : total d20 + modificateur + éventuelle Aura, marqué provisoire ; consigne de lancer physiquement le d4 et de l'ajouter. Pas de d4 automatique, ni de saisie obligatoire. Aucune réussite ou échec définitif tant que le total est provisoire.
- Même rendu si WebGL ou animation indisponibles ; si la bibliothèque 3D ne peut pas être chargée, résultat statique immédiat sans bloquer le tour. Ne pas traiter 1/20 naturel comme verdict automatique aux JDS.
- Les demandes obligatoires d'Encounter, jets de concentration avec DD, pénalités, sauvegardes spécifiques et relances natives conservent leurs contrats et validations. Aucun total provisoire transmis comme résultat définitif.

## CC-04 — recette

À 1180 × 820 et 1180 × 760 : quatre combinaisons Aura/Bénédiction, appui long et retour normal, modificateurs natifs, absence de dépense au JDS, menu réaction et correction, repos confirmé/annulé, états, FX, rechargement offline, accès aux cinq sections. Tester Chromium et WebKit, puis iPad réel ; ne pas confondre recette simulée et jeu physique. Vérifier les flux imposés d'Encounter sans les modifier.

## Branches de généralisation

- [Samoth #37](https://github.com/bryantoualy-del/Samoth/pull/37)
- [Nans #35](https://github.com/bryantoualy-del/Nans/pull/35) ; correctif de robustesse [#36](https://github.com/bryantoualy-del/Nans/pull/36)
- [Zephyr #35](https://github.com/bryantoualy-del/Zephyr/pull/35)
- [Brackmard #29](https://github.com/bryantoualy-del/Brackmard/pull/29) ; correctif de robustesse [#30](https://github.com/bryantoualy-del/Brackmard/pull/30)
- [Kentaro #29](https://github.com/bryantoualy-del/Kentaro/pull/29) ; correctif de robustesse [#30](https://github.com/bryantoualy-del/Kentaro/pull/30)
- [Rufus #49](https://github.com/bryantoualy-del/Rufus/pull/49)

Les modules locaux `compact-turn.js`, `compact-turn.css` et le rendu JDS du pilote sont adaptés aux moteurs natifs. Le test `e2e/compact-cockpit.mjs` constitue la recette commune initiale. Les branches et checks GitHub restent la source de vérité sur l'état de publication.
