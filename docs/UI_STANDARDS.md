# RPG Connect — UI Standards V1.0.1

**Amendement normatif V1.1 — Manual Resource Control (20/12/2026) :** voir la section finale de ce document. La baseline V1.0.1 ci-dessous reste historique ; les exigences MRC approuvées complètent les décisions A1–A6.

**Révision :** 2026-12-18 (v1.0.1, arbitrage A5 validé) · **Statut :** référentiel d'audit et cible de convergence, non migration.  
**Portée :** Companion tablette paysage (iPad Air 5), Encounter tablette MJ (Samsung S7 FE).  
Voir aussi [ECOSYSTEM](ECOSYSTEM.md), [GAME_STANDARDS](GAME_STANDARDS.md), [PROTOCOL](PROTOCOL.md), [QA_CHECKLIST](QA_CHECKLIST.md).

## 1. Mode d'emploi pour les agents

- **OBS** = implémentation lue dans le code aux commits de la section 12. Une présence dans un fichier n'implique ni activation sur tous les écrans, ni succès en navigateur.
- **ÉCART** = différence démontrée entre implémentations ou limite identifiée par inspection statique.
- **CIBLE** = convention proposée pour toute nouvelle évolution ; ne pas la présenter comme déjà déployée. Les changements de règles ou de comportement nécessitent une mission séparée.
- Lire les points d'entrée **et** les CSS effectivement chargés, dans l'ordre (y compris les styles en ligne, styles injectés par JS et classes liées à l'état). Éviter la simple copie de la première déclaration CSS rencontrée.
- Le HTML/CSS/JS de Kobe est la référence fonctionnelle du cockpit barde, pas une skin universelle. Samoth est la référence de parcours de métamagie/slots ; Brackmard est la référence de mécanique martiale. Pour un nouveau Companion, sélectionner les composants par capacité.
- Ne jamais dériver une règle de jeu, un statut réseau ou une quantité de dégâts de la couleur, du texte, de l'animation ou de l'ordre des nœuds DOM. Le moteur détermine l'état ; le rendu l'exprime.

## 2. Socle graphique commun : exactitudes et ambiguïtés

### UI-01 — Économie d'action

**OBS** : le CSS des clients Brackmard, Samoth, Igor, Nans, Rufus, Zephyr, Kentaro (fichiers `rpg-table-view.css`) et la copie Kobe (`src/companion/rpg-table-view.css`) déclarent les mêmes quatre valeurs :

| Signification | Token CSS déclaré | Kobe cockpit effectif (cascade) | Foof | Encounter (marqueurs) |
|---|---|---|---|---|
| Action disponible | `#F5C542` | `#F5C542` | `#F5C542` | bord `#8F7034`, texte `#F3D78B`, mini `#D6B65F` |
| Bonus disponible | `#22D3EE` | `#22D3EE` | `#22D3EE` | bord `#3F7887`, texte `#A9E5EF`, mini `#67BFD0` |
| Réaction disponible | `#E879F9` | **`#B58AFF`** | **`#B58AFF`** | bord `#725086`, texte `#D9B9ED`, mini `#B583D0` |
| Concentration active | `#10B981` | `#10B981` | `#10B981` | distinguer concentration et capacité d'agir |

Le déclenchement observé dans `Brackmard/rpg-group-view.js` (`glow(node,cost,on)`, `refresh()`) attribue ou retire `data-rpg-economy-glow` en fonction de l'état `api.getState().turn[cost]`. Pour les raccourcis contrôlés, `refresh()` vérifie également le tour actif, l'incapacité, le coût et le déclencheur de réaction. Le simple fait qu'une réaction soit disponible ne signifie pas qu'elle peut être jouée maintenant.

**ÉCART** : dans Kobe, `index.html` charge `src/ui/play-surface.css` après `rpg-table-view.css` : les sélecteurs `.app #cc-turnbar-standard [data-rpg-economy-glow=...]` plus spécifiques changent réellement le violet en `#B58AFF`, et imposent bord, outline 2 px, fond teinté et ombre. Foof (`dist/observatoire.css`) utilise le nouveau violet directement et colore également `.action-cost`. Samoth charge `samoth-subzero-theme.css` : les sélecteurs `.cc-turn-action:not(.is-used)`, `.cc-turn-bonus:not(.is-used)`, `.cc-turn-conc.is-active` imposent notamment bord/fond `#4FA9C1/#143344`, `#8C83BB/#292B47`, `#5CDDED/#184052` avec !important, distincts des outlines du socle ; le thème n'est donc pas neutre sur la sémantique. Encounter emploie des teintes de même famille mais des codes différents (`styles.css .economy-marker` et `.economy-mini`).

**CIBLE VALIDÉE (A5, 18/12/2026)** : conserver or / cyan / magenta / vert pour tous, sans ambiguïté PV/soin. La réaction utilise obligatoirement `#E879F9` dans les nouvelles évolutions du socle ; `#B58AFF` reste une divergence historique de Kobe/Foof à migrer progressivement, et non une alternative fonctionnelle. Aucune recoloration appliquée par cette révision documentaire. Les couleurs de disponibilité ne changent pas avec la DA. Le fond, la matière, la bordure neutre et l'accent décoratif restent personnalisables. La couleur n'est jamais seule : texte « Disponible », « Utilisée », « Bloquée », « Concentration : [sort] », attribut disabled si non jouable, et raison dans le détail. Les valeurs d'état doivent rester lisibles même lorsque le bouton est désactivé.

Exemple de CSS cible (ne pas introduire dans cette mission) :

```css
:root {
  --eco-action: #F5C542;
  --eco-bonus: #22D3EE;
  --eco-reaction: #E879F9; /* standard validé A5 */
  --eco-concentration: #10B981;
}
[data-rpg-economy-glow=action] { --rpg-economy-glow: var(--eco-action); }
[data-rpg-economy-glow=bonus] { --rpg-economy-glow: var(--eco-bonus); }
[data-rpg-economy-glow=reaction] { --rpg-economy-glow: var(--eco-reaction); }
[data-rpg-economy-glow=concentration] { --rpg-economy-glow: var(--eco-concentration); }
[data-rpg-economy-glow] {
  outline: 2px solid var(--rpg-economy-glow);
  outline-offset: 1px;
}
.is-used { opacity: .55; filter: saturate(.6); }
```

 Ne pas utiliser `opacity` comme seule information. Le jet d'attaque (or `#E5B963`) et l'action (or `#F5C542`) restent deux tokens distincts.

### UI-02 — Couleurs des résultats typés

**OBS** : palette indépendante de la DA, déclarée dans `Kobe/companion-result-card.js`, `Brackmard/companion-result-card.js`, `Samoth/companion-result-card.js`, `Encounter/encounter-typed-damage.js` et `Encounter/encounter-v13-results.css`. Le test `Encounter/encounter-universal-colors.test.js` vérifie explicitement quelques tokens et les alias. Reprendre cette palette sans personnalisation.

| ID sémantique UI anglais | Français | Couleur exacte |
|---|---|---|
| attack | Jet d'attaque | `#E5B963` |
| bludgeoning | Contondant | `#B49B7B` |
| piercing | Perforant | `#A9BAC8` |
| slashing | Tranchant | `#E17A80` |
| fire | Feu | `#FF6538` |
| cold | Froid | `#65D9F5` |
| lightning | Foudre | `#F6D44B` |
| thunder | Tonnerre | `#568BEB` |
| acid | Acide | `#A4D64F` |
| poison | Poison | `#39B87B` |
| necrotic | Nécrotique | `#9461BC` |
| radiant | Radiant | `#FFE19A` |
| psychic | Psychique | `#E577D6` |
| force | Force | `#B18BFF` |
| healing | Soins | `#34D399` |
| temporary | PV temporaires | `#38BDF8` |
| regeneration | Régénération | `#86EFAC` |
| blocked | Soins bloqués | `#94A3B8` |

La valeur `--crf-semantic` colore légende, valeur et bordure de `.crf-typed` avec !important, donc prime sur les variables de thème `--crf-damage`, `--crf-heal`. Les couleurs génériques de dégâts non typés restent différentes (Kobe `#DC8B73`, Samoth `#D98595`, Brackmard `#FF9A80`). Les alias doivent être normalisés à partir de la donnée métier, jamais du seul nom d'icône ; ne pas remplacer les identifiants du protocole par les libellés visuels.

**CIBLE** : utiliser la palette ci-dessus dans la vue, journal, carte de résultat et Encounter. Un type inconnu conserve le libellé générique, ne pas inventer un type par couleur. En cas de plusieurs composantes, montrer le total **et** chaque composante colorée, avec type, formule et quantité ; ne pas afficher de dégâts potentiels comme déjà appliqués. La meilleure référence de présentation du total avec composantes est Encounter (voir UI-10). Brackmard et Samoth calculent `totalDamage` dans `showStructured` pour piloter `revealResult`, mais ne rendent pas ce cumul en carte séparée ; Kobe itère directement les parties. Ne pas prendre le calcul intermédiaire pour un total affiché.

### UI-03 — Carte de résultat (Result Focus)

**OBS** : `companion-result-card.css/js` est une famille de composants, pas un fichier unique. Le blob JS est commun à Brackmard/Igor/Nans/Zephyr mais distinct pour Kobe, Samoth, Rufus, Kentaro, Foof. Son API structurée existe sur les références :

```js
// Exemple UI construit à partir des champs lus dans showStructured.
// Ce n'est pas un message réseau et ne déclenche aucun dégât.
window.CompanionResultFocus.showStructured({
  eventId: "test-jet-1",
  title: "Trait de feu",
  attack: { dice: [14], bonus: 9, total: 23, mode: "normal" }
});
window.CompanionResultFocus.showStructured({
  eventId: "test-resolution-1",
  title: "Trait de feu · Touché",
  damages: [{ type: "fire", amount: 12, formula: "2d10", dice: [7,5] }]
});
```

Les événements attaque/résolution ont des IDs distincts pour ne pas être supprimés par la déduplication d'affichage `renderedActionIds`. `showStructured` accepte aussi `heals: [{amount,kind,formula,dice,bonus}]`, `protections: [{amount,label}]`, `domain:'social'` (rejeté). Anciennes entrées `show(title,description)` et observateur des rubans existent pour compatibilité : les regex ne garantissent pas la lecture correcte de toutes formulations. Ne plus produire de message métier en concaténant du texte pour ce parseur.

**OBS** (Kobe `companion-result-card.css`) : carte `#companion-result-focus` fixe centrée en haut `top:max(70px,env(safe-area-inset-top,0px) + 60px)`, largeur `min(570px,calc(100vw - 28px))`, hauteur max `min(50dvh,380px)`, ascenseur interne, rayon 15px, padding 13/16/16px ; titre 17–24px, montant 36–51px chiffres tabulaires, libellé 10px ; fermeture 44×44, `role=status`. `z-index:9900` ; confirmation native `#hitModal` portée à 10050, afin que Touché/Raté reste prioritaire. Kobe `src/ui/app.js:updateRibbon` masque les dégâts précalculés de Trait de feu jusqu'à la confirmation et actualise l'affichage avant les effets.

**CIBLE** :
- Un seul résultat lisible ; supprimer visuellement le ruban natif redondant sans perdre Annuler/Fermer ni le journal.
- Construire le résultat directement à partir de la résolution retournée par le moteur ; pas de déduction de quantité à partir du DOM.
- Afficher « Jet d'attaque » puis « Touché / Raté / Critique » ; jamais présenter les dégâts sur un échec comme appliqués. Afficher l'état réseau « annoncé / en attente / appliqué » selon le protocole, pas via une supposition du front.
- Le résultat de dés sociaux n'ouvre pas le panneau de dégâts, y compris si son titre contient un mot mal interprété par une regex.
- Une nouvelle action ou navigation ne doit pas laisser une carte obsolète masquer la suite du combat. Fermeture accessible sans masquer indûment le bouton de résolution.

## 3. Dimensions, typographie, architecture d'écran

### UI-04 — Famille de turnbars

**OBS** : `companion-turnbar.css` est identique (même blob Git) chez Brackmard, Igor, Nans, Rufus, Kentaro, Samoth. Zephyr a une variante. `companion-turnbar.js` installe `#cc-turnbar-standard` par-dessus les contrôles historiques en copiant une partie du style calculé ; son MutationObserver synchronise les labels et états et les boutons de la barre servent de proxy aux contrôles natifs. L'ordre est Tour/Round, Action, Bonus, Réaction, Mouvement, Dégâts du tour, Concentration, Suivant, Nouveau tour local (conditionnel), Repos court, Repos long. Les deux commandes de tour legacy restent distinctes en Table Libre dans ce code (`local.hidden=!table`, `next.disabled=table&&localEnded()`).

| Géométrie vérifiée (barre legacy) | ≥700 px | ≥1024 px |
|---|---|---|
| Hauteur cellule | 44 px | 46 px |
| Colonnes | 56 58 58 62 68 72 minmax(82px,1fr) 76 62 62 px | 64 72 72 76 84 88 minmax(108px,1fr) 92 72 72 px |
| Gap / padding | 4 / 6 px | 5 / 7 px |
| Rayon cellule / barre | 9 / 12 px | idem |
| Icône / libellé / état | 11 / 9 / 7.5 px | 12 / 10 / 8 px |
| État utilisé | opacity .48, saturation .55 | idem |

En Table Libre, la grille legacy passe à `repeat(6,minmax(40px,1fr)) minmax(66px,1.25fr) 72px 89px 45px 45px` (dès 700px). La barre legacy utilise `position:sticky`, `top:max(6px,env(safe-area-inset-top))`. Kobe possède un composant directement rendu (`src/ui/app.js:turnbar()`) avec tour, initiative, action, bonus, réaction, mouvement, concentration, repos ; il ne faut pas utiliser la liste de cellules legacy comme preuve de son DOM. Sa barre d'économie est séparée du CTA `.turn-finish` de son dock fixe inférieur. `src/ui/play-surface.css` fixe texte d'état à 10px, actions 12px, et le dock prévoit safe-areas ; elle passe à cinq colonnes sous 720px. Foof a un modèle indépendant `.turn-resource` et footer conditionnel.

**CIBLE** : prendre le modèle direct Kobe dans les nouveaux écrans ; conserver une vue compacte des états et des raccourcis, et un unique CTA principal de tour dont le libellé suit le mode et l'état (voir règles et protocole). Ne pas proxyfier des contrôles cachés dans une nouvelle architecture. Rendu et commandes séparés. Une correction volontaire des dépenses doit être distinguée de leur utilisation ordinaire (Kobe gère une restauration par clic avec aria-label explicite ; elle ne doit pas ressembler à un second lancer). Le tour actif, le mode local/partagé et l'état du réseau doivent rester visibles.

### UI-05 — Gabarits et tokens de densité

| Élément | OBS | CIBLE |
|---|---|---|
| Surface physique | Aucun appareil réel mesuré pendant cet audit ; objectif utilisateur 1180×820 CSS px paysage | Tester 1180×820, et 1180×746 (UI navigateur), puis taille réelle relevée sur chaque appareil ; ne pas assimiler pixels physiques/CSS |
| Texte operationnel | Kobe `system-ui,-apple-system` ; corps 12–16px typique de la play-surface ; titres en serif, Samoth/Brack aussi titres serif ; Foof Inter/Cormorant | corps 14–16px, détail 12–13px, titre 20–28px, valeur résultat 36–51px, chiffres tabulaires. Taille d'état legacy 7.5–8px à relever |
| Tactile | Beaucoup de boutons/actions 44px, carte de sort Kobe 62px min, certains favoris/filtres Samoth 30–36px | cible minimum 44×44 CSS px pour contrôle primaire ; 8px espace conseillé ; texte long qui déborde = échec |
| Espacement | 4/6/8/10/12/14px récurrents ; rayons 8–15px (cartes/résultats) | base 4, padding 8–12, gaps 8–12, rayon interactif 8–10, rayon conteneur 12–15px |
| Défilement | Kobe grimoire liste seule scrollable, dock fixe ; Foof .side scrollable ; Encounter popup à scroll dédié | cockpit sans scroll global pour actions essentielles ; au plus un scroll vertical par zone, pas de défilement horizontal du document ; scrollbar verticale propre au catalogue et journal |
| Safe area | `viewport-fit=cover`, `env(safe-area-inset-*)`, `dvh` dans Kobe/Encounter | respecter safe-areas haut/dock ; tester toolbar Safari ouverte, rotation et retour, modale clavier, mode web app |
| Priorité couches | Kobe dock z=40, FX z=180, carte 9900, hit 10050 (selon composant) | conserver ordre relatif (données < FX passifs < résultat < confirmations prioritaires) ; pas de duplication ni de compétition en z-index |

L'iPad Air 5 donne la cible UX explicitement retenue, pas une affirmation de viewport permanent. La Samsung S7 FE doit recevoir le test paysage avec son navigateur réel, en capturant `innerWidth`, `innerHeight`, `devicePixelRatio`, `visualViewport.width/height`. Proposer en supplément un profil Android simulé 1280×800 et un profil réduit 960×600 : valeurs de recette, non mesures physiques. Utiliser un style responsive, pas de `transform:scale` global pour faire tout entrer.

### UI-06 — Combat

**OBS Kobe** : `.turn-header` (identité + PV/CA + états), `.turn-board`, `.turn-lane`, `.turn-command` et `.ardent-combo` (support spécifique), `.turn-dock` fixe. `.turn-command` a hauteur min 62px, grille `36px minmax(0,1fr) auto`, gap 9px (style de base, thème personnalise visuels). Breakpoint paysage ≥960px, ≥740px hauteur : cockpit flex et répartition de la hauteur entre lanes, padding bas `68px+safe-area`. Le bandeau d'état et état FX est visible. L'accès à Trait de feu et aux actions usuelles est prioritaire.

**OBS Brackmard** : `index.html` et `companion-v3.js/css` associent attaque signature, ressources, manœuvres, défenses/réactions et jet de confirmation. `startAttack()`, `attackRoll()`, `askHit()`, `resolveHit()` ; en mode contrôlé, l'attaque exige une cible Encounter. Son parcours de combat martial est meilleur point de départ pour Extra Attack, manœuvres et options d'armes. Igor réutilise notamment la même turnbar CSS, carte de résultat et client CSS que Brack ; ajouter ses capacités via modèle de données/adapter, pas par copie des règles de classe de Brack.

**OBS Samoth** : cockpit de sorts / métamagie / invocation propre à l'ensorceleur, `companion.js:cast(id), usableSpell()` et `renderCastSetup()`; son coût de métamagie, phase dragon, bâton et nombres de cibles sont des spécificités, pas un design system. `samoth-combat-v2.css` ajuste la densité et les états. Pour une classe sans métamagie ne pas reproduire ces boutons.

**CIBLE** : navigation stable (Combat, Grimoire si applicable, Social, Personnage/Inventaire, Groupe/état réseau, Journal selon besoin). Une attaque primaire doit être identifiable et déclenchable immédiatement. Préserver les raccourcis d'un personnage, garder les règles longues dans un accordéon ou une fiche. À côté du nom de la capacité : coût action/bonus/réaction, nombre de charges si limité, état jouable, raison si indisponible. Pas de badge ou panneau narratif qui évince les PV, actions ou cibles du viewport. Le joueur doit pouvoir utiliser son personnage en mode local sans panneau de connexion obligatoire.

#### Navigation principale des Companions sur tablette paysage — DS-NAV V1.0

Décision Bryan du 01/01/2027. Référence stricte de navigation : [Rufus, main b7d570e](https://github.com/bryantoualy-del/Rufus/blob/b7d570e0c2a54f854e9cccb7a333f6e5c95afe98/index.html). Cette référence porte sur le composant de navigation, pas sur les cockpits, les règles ni les DA.

| ID | Exigence |
|---|---|
| DS-NAV-01 | En-tête permanent, barre de tour, puis navigation principale (dans cet ordre), puis sous-sections contextuelles et contenu. Cinq sections, ordre et libellés stricts : Combat, Sorts & pouvoirs, Social, Journal, Groupe. Même pour les profils martiaux ; la rubrique Sorts & pouvoirs regroupe les capacités, manœuvres, ressources ou vestiges réellement applicables. |
| DS-NAV-02 | À partir de 960 px en paysage : cinq colonnes de largeur égale, plus commande RPG compacte à droite (73 px de référence), largeur utile complète. Boutons principaux 44 px minimum, espacement 7 px, rayon 6 px ; pictogrammes locaux communs nav.combat, nav.grimoire, nav.social, nav.journal et nav.group, 20 px. Aucun ancien bouton flottant concurrent, aucun emoji ajouté au socle migré. Halo/ink/surface adaptés à chaque DA. |
| DS-NAV-03 | Sous-sections variables selon personnage, commandes natives préservées. Nans : Cor dans Sorts & pouvoirs, pas de raccourci depuis Combat tant que Bryan ne l'a pas validé ; Kentaro : Défenses sous Combat, Spectre sous Sorts & pouvoirs, Inventaire sous Social ; Brackmard : Ressources et Manœuvres dans Sorts & pouvoirs ; Zéphyr : BINAH dans Sorts & pouvoirs ; Samoth : Dragon sous Combat. Les sous-sections restent atteignables par une interaction native, y compris les transitions automatiques de tour du Spectre. |
| DS-NAV-04 | Navigation principale stable sur toutes les vues, état actif explicite (aria-current/page ou état équivalent), aucun changement de ressource, règles ou protocole par navigation. Conserver mode compact et rotation, cache des assets locaux, contrôle du groupe et de la connexion. |
| DS-TURN-01 | La commande de fin/tour suivant appartient à la barre de tour (hors dock tablette), restent visibles et interactifs : identité du tour, économie, mouvement, concentration, repos et autres champs natifs. Préserver la couleur de réaction #E879F9 et tous les callbacks, autorité MJ et Table Libre. |
| DS-CAR-07 | Le panneau permanent Caractéristiques donne accès aux Tests et JDS. Ne pas afficher un second accès général redondant « JDS » dans le cockpit. Les réglages d'aura/bénédiction restent accessibles sous « Effets », le formulaire de résolution natif depuis la carte JDS, ainsi que concentration, JDS contre la mort et JDS contextuels. La refonte globale de Social est hors périmètre. |
| DS-CMD-01 | Les commandes génériques sont accessibles, lisibles et contextuelles ; l'attaque d'opportunité reste près des sous-sections ou dans le cockpit sans rangée pleine isolée. Supprimer doubles encadrements de navigation et réservations obsolètes pour le RPG flottant. Pas de suppression de fonctionnalité ni de réinterprétation des coûts. |
| DS-NAV-05 | Recette 1180 × 820, 1180 × 790, 1180 × 760 : cinq sections + RPG dans l'ordre et au même niveau, onglet actif, absence de clipping horizontal et contrôle principal de combat visible ; tester les cinq sections, ressources spécifiques, JDS permanent, ouverture/fermeture RPG, rotation et réouverture offline. Contrôler Chromium et WebKit ; distinguer appareil physique et simulation. |

Composants de référence versionnés : [navigation-v1.css](../design-system/navigation/v1.0.0/navigation-v1.css) et [navigation-v1.js](../design-system/navigation/v1.0.0/navigation-v1.js). Adapter aux callbacks natifs / render de chaque Companion ; aucune dépendance réseau, aucune modification du moteur de jeu. Kobe utilise son renderer natif et la géométrie commune dans sa feuille de rollout. Ne pas remigrer Rufus ni les profils hors lot sans mandat explicite.

### UI-07 — Grimoire

**OBS** Kobe `src/ui/spell-ui.js:spellbookPanel, filterSpells, handleBookControl, handleBookClick`, `src/ui/play-surface.css` : recherche/favoris/filtres, liste et détail en deux colonnes `minmax(0,1.22fr) minmax(0,1fr)`, gap 10px, liste `max-height:max(260px,calc(100dvh - 325px))`, overflow auto, fiche avec nom/niveau/incantation/portée/DD/concentration/slot ; favoris 44×44, icône de fiche 60×60. Sous 900px supprime portée de la ligne, sous 720px passe en une colonne. La position de scroll est conservée au re-render dans `app.js:render()`.

**OBS** Samoth `samoth-grimoire-v2.js/css` reprend un catalogue avec recherche accent-insensible, favoris, double panneau (liste `minmax(260px,42%)` puis détail). Son détail présente slots et métamagie, avec CTA 44–48px ; certains filtres 34–36px sont plus petits que cible. C'est une bonne référence pour le contrôle du coût d'incantation et la surincantation.

**CIBLE** : sélectionner la fiche, choisir l'emplacement **seulement si nécessaire**, lancer une fois. Le CTA ne doit jamais laisser croire qu'un sort non préparé ou interdit est disponible. Pré-sélectionner le dernier choix valide ou le plus petit emplacement admissible, sans modifier la règle de ressource ; indiquer l'option retenue. L'état de favoris est un choix UI, pas une ressource. Conserver recherche + filtre + scroll + sort sélectionné après un lancer ou mise à jour réseau ; test avec une liste vide et avec de nombreux sorts. Les sorts communs utilisent les pictos existants autorisés ; les spécifiques gardent identité dédiée. Pas de texte de règle inventé pour équilibrer visuellement des fiches.

## 4. Sélection des cibles et confirmations (UI-08)

**OBS** : `rpg-multi-target-ui.js` est du même blob chez Brackmard, Samoth, Igor, Zephyr, Nans, Kentaro, Rufus. Le composant `openPicker(source='')` vérifie le mode contrôlé, appelle `net.prepareTargets({targetMode:'multi',open:false})`, ouvre le dialogue, rafraîchit l'affichage. `chooseTargets({list,min=1,max=1,title='Choisir les alliés'})` renvoie une Promise de sélection, annulation = liste vide ; ne pas appeler deux fois tant que `choice` est en cours. Les contrôles ont min-height 44px, icônes de cible 44×44, liste max-height 48dvh, état `aria-pressed=true` (fond `#264860`, bord `#97D6FF`), rendu périodique 750ms. Source de vérité sur les IDs : contexte RPG, jamais position dans la liste. Brack et Samoth utilisent les APIs de contexte du client connecté ; Kobe a des voies distinctes : `openSpellCast()` lance Trait de feu vers « Cible annoncée » dans la voie locale, `quickAttack()` prépare une résolution, `hitDialog()` affiche le total puis deux décisions ; `openSpellResolve()` expose les options avancées de défense. Samoth a `confirmHit()`, `rpgSaveContext()`, `sendEncounterSave()` pour le mode connecté. Foof a `attackDialog()`, `resumeAttack()` et `saveDecision(area)` avec Échec/Réussite, autres décisions sous details, compteurs de groupe Échecs/Réussites/Immunités (ce ne sont pas des cibles Encounter identifiées).

**CIBLE** : parcours sous forme de contrats d'interaction. Les nombres suivants sont objectifs (mode déjà prêt et écran combat ouvert), pas mesures de taux de clics sur matériel.

| Scénario | Séquence minimale cible | Budget interactions |
|---|---|---|
| Attaque mono Table Libre | CTA attaque → jet et confirmation immédiate Touché/Raté (critique proposé si naturel 20) → résultat | 2 |
| Attaque mono contrôlée, cible déjà choisie | CTA attaque → résolution selon règle / autorité ; confirmation uniquement si nécessaire → résultat | 1 + éventuel verdict |
| Contrôlée, cible exigée et absente | Sélectionner la cible (ou ouvrir le choix si nécessaire) → CTA / résolution → feedback | 1 choix + lancer/verdict |
| Sort à sauvegarde mono libre | Lancer → Échec / Réussite (DD et carac visibles) → résultat | 2 hors choix slot variable |
| Sort zone libre | Lancer → nombres échecs/réussites/immunités dans une seule vue → Résoudre groupe | 1 vue de décision, pas une modale répétée par cible |
| Multi contrôlé | Lancer / choix cibles multi → sélectionner les IDs visibles → confirmer une fois → statut MJ → résultats par cible | N sélections + au plus 1 validation, hors choix initial |
| Soins / effet alliés | Choix minimal, limites min/max et raison des indisponibles → confirmer une fois | 1 vue de sélection |

Ne pas inventer de cible pour un effet réellement adressé à Encounter. Pour une annonce Table Libre, une quantité de cibles non identifiées autorisée reste une annonce, pas une opération ciblée ni une écriture PV officielle. Les verdicts doivent séparer « attaque touche » et « cible réussit sa sauvegarde », même si la couleur est similaire dans une skin. Côté MJ, décision ne doit pas être dupliquée côté joueur si l'autorité est ailleurs. Les exceptions (immunité, résistance, vulnérabilité, critique exceptionnel, résolution par CA, annuler/remplacer concentration) se trouvent dans « Autre décision » ou un détail accessible en 1 interaction. Pas d'empilement de modales « Êtes-vous sûr ? » lors d'actions répétitives. Pour critique 20 / échec 1, confirmer selon règles du moteur, pas selon simple seuil visuel.

**Annulation / latence :** fermer le picker avant une dépense ne consomme rien sauf règle explicite du moteur ; distinguer un abandon d'une résolution déjà engagée ; bloquer doublon de submit pendant attente ; maintenir brouillon et sélection par ID tant que valide ; réafficher un état périmé sans laisser envoyer vers une ancienne cible invisiblement.

## 5. Dés et Social (UI-09)

**OBS** : Pik est à l'origine de la présentation 3D (`Pik/dice-engine.js`: `window.PikDice={roll,close,cancelAll,getSettings,setSettings,version:'2.2.0',source:'social-only'}`). Deux versions de blob de dérivé commun sont présentes :
- `Kobe/src/companion/dice-engine.js` = `Foof/dist/dice/dice-engine.js`.
- `Brackmard/dice-engine.js` = Samoth/Igor/Rufus/Nans/Zephyr/Kentaro (autre SHA).
- `window.CompanionDiceEngine` expose `roll(opts)` (Promise), `close`, `cancelAll`, `getSettings`, `setSettings`, version `2.2.0-cc`, source `social-only`. `CompanionSocialDice.show({label,dice,bonus,total,mode})` adapte les jets *déjà calculés*, choisit la représentation max/min si adv/dis, montre les dés et bonus. Les préférences sont par personnage `ccDiceSettingsV1:<id>`, valeurs par défaut `{speed:'cinematic',sound:true,haptics:true}`. Durées d'animation Kobe 680ms rapide et 1620ms cinématique ; préférence off ou reduced-motion court-circuite l'animation. File d'attente et nettoyage géométries/matériaux/textures ; fallback DOM si 3D indisponible.
- Kobe `src/ui/social.js` : Compétences, Carac. & JdS, Infos utiles ; modes Normal, Avantage, Désavantage ; option jet physique. Foof `dist/app.js:playSocialRoll` appelle également `CompanionSocialDice.show`. Les fichiers social-dice.js divergent au minimum par thème.
- Le mode `social-only` doit être respecté : ne pas injecter la présentation 3D dans le moteur d'attaque par défaut. Les animations bloquantes dans la chaîne d'une attaque réintroduiraient un clic.

Exemple d'appel au moteur de présentation observé (résultat fictif) :

```js
window.CompanionSocialDice.show({
  label: 'Persuasion', dice: [8,17], bonus: 9, total: 26, mode: 'adv'
});
```

**CIBLE** : conserver le moteur de règles indépendant (il valide jet physique, avantage, bonus, décision et persistance), réutiliser un seul renderer de dés sociaux configurable par palette. Tous les jets (y compris Jets de Sauvegarde/Caractéristiques) montrent naturel(s), bonus, total ; ne pas relancer pour l'animation ; ne pas envoyer au MJ un jet privé sans demande explicite. Empêcher plusieurs overlays simultanés, l'utilisateur peut couper son, vibration, effets et passer en mode rapide/off. Garantir le total en mode off sans devoir ouvrir le journal. Préférer `crypto.getRandomValues` ou l'API du moteur actuel, pas `Math.random` dans un nouveau composant de règles ; le renderer ne produit aucun résultat autoritatif.

## 6. Encounter : référence de lisibilité MJ (UI-10)

- **OBS** `Encounter/combat-view.css` (plusieurs overrides), `combat-width.js` : grille Combat initiative/cible, variable `--initiative-column-fr:55fr`, `--target-column-fr:45fr`, réglable, préférence `encounter:combat-column-weight:v1`. À ≤760px colonne unique de secours ; le slider disparaît. `topbar`, `roundbar` sticky ; ne pas substituer une navigation mobile à ce workflow MJ.
- **OBS** `encounter-v13-results.css/js` : popup volontairement fermable, action libre affichant jet et potentiel, résultat attaque avec « Touché/Raté », total et composantes typées. Largeur 580px en base, jusqu'à 600/660px selon variante ; montant 36–62px ; bouton fermeture 44×44px. Version finale pour action libre `max-height:min(74dvh,calc(100dvh - 125px))`, scroll vertical tactile ; seuil 650px hauteur ajuste le haut et hauteur. Les actions de sauvegarde avec plusieurs types utilisent une rangée horizontale interne, scrollable si nécessaire : ce n'est pas l'autorisation de faire scroller tout le cockpit. Palette section 2 ; tests `encounter-v13-results.test.js` et `encounter-universal-colors.test.js`.
- **CIBLE** : le MJ voit en permanence tour, participants, état et décisions pending ; ne jamais demander de confirmer les dégâts à plusieurs endroits. Cible sélectionnée doit rester évidente ; ne pas confondre carte du participant et action en attente. Proposer vue compacte des composantes et résultat, avec texte et couleurs partagés. Garder les actions collectives et décisions à portée, les relevés détaillés dans le Journal. Valider le redimensionnement de la grille sur tablette Samsung, noms longs, scroll popup, changement d'initiative, reprise après reconnexion et absence d'overlap.

## 7. Pictogrammes et états (UI-11)

**OBS** `rpg-visual-types.js` expose `RPGVisualTypes.damage(value)`, `damageIcon(value,size=28)`, `condition(value)`. Les 13 types renvoient nom français, fichiers `degats_<type-fr>.png` 256 et `degats_<type-fr>_64.png`. L'icône de résultat est créée par `damageIcon` depuis `./assets/icons/damage/`, avec taille 28×28, `alt`/title ; dans carte Companion avec libellé visible, alt vide pour ne pas répéter. Conditions normalisées : blinded, charmed, deafened, frightened, grappled, incapacitated, invisible, paralyzed, petrified, poisoned, prone, restrained, stunned, unconscious, exhaustion. Ex. `condition('À terre')` => prone ; des aliases sont explicitement supportés (ex : neutralisé/incapacité). Voir manifestes du projet et `RPG-Connect/rpg-connect-icon-registry.js`. Les fichiers 256/64 et leur style ne sont pas à recréer indépendamment.

**CIBLE** : conserver les IDs de types et conditions dans les données sans modifier le protocole ; utiliser le mapping UI, libellé et tooltip si utile. Icônes de sort : mêmes assets autorisés pour même sort commun, image distincte pour aptitudes uniques ; éviter des caractères emoji non testés sur les deux plateformes pour un état critique. Icône 28px résultat, 32–44px action, 44–60px détail selon gabarit. En cas d'image absente, texte intelligible. Associer PV temporaires à `#38BDF8`, concentration à `#10B981`, dommage/soin à leur type ; ne pas recolorer le rouge d'une palette narrative comme alerte d'impact. Pour config Cogneur lourd/stance/métamagie, afficher selection et coût, pas une carte « dégâts » entraînée par les nombres d'une description.

## 8. FX premium, fluidité et feedback (UI-12)

**OBS** Kobe `src/ui/kobe-vfx.js` (couches `.kfx-v2` fixed z-index 180, `pointer-events:none`, `contain:layout style`, réduction mouvement dans CSS, cleanup timers 560ms ou durée thème + 240ms), `kobe-premium-fx.js` (animation et annulation de frame, timeout de fin), `kobe-premium-shader.js`, `kobe-spell-vfx-v10.js`, `sprite-vfx.js`. `app.js` et carte Result Focus explicitent le rendu du résultat avant l'effet visuel. Samoth possède des effets de froid et désintégration dédiés ; Brackmard `hitFX()`, `last-stand-visuals.js` et FX martiaux ; Kentaro `kentaro-fx.js`; Wonq `wonq-combat-fx.js` + `wonq-fx-overhaul.js`; Foof `dist/spell-fx.js`, `premium-fx.js`/shader, reduced-motion CSS ainsi que l'observatoire ; Pik utilise un effet médical et moteur de dés dédié. Ce sont des choix artistiques à isoler, pas des dépendances du moteur du combat.

**CIBLE** :
1. Commande validée → mise à jour état/ressources → résultat visible et lisible → lancement FX non bloquant. Aucun callback FX ne valide ou ne dépense une capacité.
2. Une couche unique et annulable par action ; `pointer-events:none`, cleanup timeout/RAF/listeners/ressources WebGL même après changement d'onglet. Distinguer les effets d'un jet, d'un hit, d'un soin et d'un échec.
3. Réduire les mouvements (préférence OS + bouton explicite), fallback simple CSS/DOM si shader non supporté. Privilégier transforms/opacity ; pas de boucle permanente d'animation de décor.
4. Le joueur peut cliquer sur l'action suivante pendant FX sans double rendu/dépense ; résultat et confirmation au premier plan tout le temps.
5. Budget de recette proposé, à mesurer localement : feedback visible ≤100 ms en p95 sans réseau, ≤200 ms changement de vue sec ; animation combat ordinaire ≤1.2 s, signature ≤2.0 s sans bloquer ; établir un profil de frame-time et mesurer nombre de timers/RAF après 30 actions (aucune croissance persistante). Ne pas annoncer 60 FPS sans trace réelle.
6. Précharger seulement les textures utiles, jamais l'énorme catalogue de tous les compagnons. Vérifier baisse des préférences en session, mise en arrière-plan, absence de multiplication des observations de mutation.

## 9. Direction artistique propre (UI-13)

| Couche | Commun obligatoire | Variable autorisée |
|---|---|---|
| Sécurité et sens | économie, états, cible, DD/verdict, résultats typés, disponibilité, connexion | aucune inversion des couleurs |
| Gabarit | cockpit, grille liste/détail, résultats, gestes, zones tactiles/dock, journal | position secondaire non critique selon capacités |
| Typographie | hiérarchie, taille opérationnelle, chiffres tabulaires | famille de titre/personnalité, accent décoratif |
| Visuel | types de dégâts/conditions et pictos des capacités réellement communes | portrait, emblème, matières, pictos des pouvoirs spécifiques, motifs, rendu FX |
| Jeu | règle lue dans moteur et fiche personnage | pouvoirs/ressources/rituels uniques, jamais copier des capacités pour équilibrer le design |

Exemples de tokens **observés** : Kobe `--obsidian:#151419`, `--copper:#B86637`, `--red:#872F35`, `--gold:#E5B963`, `--ivory:#F0E5CE`, `--panel:#211E23`, `--muted:#C6B9A5` (`src/ui/styles.css`) ; Samoth thème glace `--bg:#10151D`, `--panel:#202C3C`, `--ink:#D9F6FF`, `--ice-cobalt:#1651B8` (`samoth-subzero-theme.css`) ; Brack carte `--crf-accent:#D6A15F`, panel `#191A1D`, deep `#0B0D10`, ligne `#8D6235` (`index.html` inline) ; Foof fond `#100E16`, texte `#F5EAD8`, police Inter et Cormorant (`dist/observatoire.css`). Ces tokens ne déterminent pas l'effet fonctionnel.

Pour tout nouveau personnage : proposer une palette décorative, emblème, portrait et plan d'icônes avant création ; vérifier provenance et cohérence. Pas de duplication d'un portrait ou d'un équipement spécifique de Kobe vers un autre personnage. Pas de refonte d'une DA validée sans commande.

## 10. Matrice de référence et écarts par application

| App | Implémentation inspectée | Décision de réutilisation / écart |
|---|---|---|
| Kobe | module `src/ui/app.js`, `play-surface.css`, `kobe-theme.css`, spell/social/combat-ui, FX, result card | meilleur gabarit cockpit barde et accès rapide ; modèle direct, résultat avant FX ; réaction divergente, carte multi-parties sans même cumul explicite |
| Samoth | `companion.js/css`, grimoire-v2, combat-v2, subzero, turnbar, multi-target | bon détail des coûts/slots, métamagie et cibles ; override sémantique de skin, petits filtres et duplication barre native/proxy |
| Brackmard | `index.html`, `companion-v3.js/css`, multi-target, groupe | meilleure base martiale, attaque/hit confirm, composantes typées, composants copiés. Ne pas importer ses ressources personnelles |
| Igor | `index.html`, `igor-ui.js`, `igor.css`, `companion-v3.js/css`, client résultat et turnbar | base Brack réemployée (plusieurs blobs identiques) ; adapter données/armes/DA, comparer le flux au modèle martial |
| Kentaro | `kentaro-modern-ui.js`, `kentaro-combat.js`, shell, social, result focus, `kentaro-fx.js` | bonnes pistes combat/FX et état spécifique ; result focus distinct, ne pas remplacer sans tests |
| Rufus | `companion-v3.js/css`, `rufus-ammo-ui.js`, `rufus-combat-v2.css` | interface spécifique munitions/arbalète ; blob commun dés/target, résultat diverge |
| Zephyr | `index.html`, `zephyr-combat.js`, `zephyr-titan-layout.css`, `spiritual-weapon.js` | spécificité Titan/arme spirituelle ; turnbar CSS variante, même moteur dés legacy |
| Nans | `nans-v2.css/js`, `brack-theme.css`, `companion-v3.css/js` | thème et Volto spécifiques ; copies de composants partagés, ne pas reproduire un thème en cascade pour nouvelle classe |
| Foof | `dist/app.js`, `dist/observatoire.css`, catalogue, FX et dés | bon élément à reprendre : décision rapide de sauvegarde avec chemins avancés séparés ; rendu indépendant, violet Kobe, compteurs de zone locaux pas équivalents à IDs Encounter ; min-height 820 à contrôler sur viewport réduit |
| Wonq | `index.html` bootstrap + `session-journal.js`, `social-journal.js`, FX, `rpg-connect.js` | reconstruction dynamique d'une ancienne page du même repo (commit `689201c0a472ebd806183b1747d3d1e481ad30ea`) et injection des modules courants ; risque fragilité des points d'injection, dépendance au réseau ; pas d'équivalence démontrée du renderer partagé |
| Pik | `index.html` bootstrap + `social.js`, `dice-engine.js`, `medical*.css/js`, `action-availability.js` | source d'origine du renderer dés 3D ; bootstrap depuis commit `9b36eebfd2cb215293fb1a067b0ea80e0d7dae82` via remplacements textuels ; différent de l'API CompanionDiceEngine, fragilité à isoler |
| Silas | `index.html`, `silas-inventory.js`, `signature-icon.js` | turnbar, jet et renderer locaux monolithiques ; pas de preuve du standard complet de groupe/résultat v5 dans entrée actuelle |
| Tuskhan | `index.html` | profil martial/barbare avec HUD, rage, arme et JS inline, responsive 768px/1100px ; ancien modèle non démontré conforme v5 |
| Pilot20 | périmètre connexe : `web/app/companion.js`, `src/connect.js`, `src/forge/encounter-host.js` | piste pour moteur partagé/éditeur générique ; ne pas substituer à la série de compagnons de campagne sans mission distincte |
| Encounter | `index.html`, `combat-view.css`, `combat-width.js`, `encounter-v13-results.css/js`, `encounter-typed-damage.js` | référence MJ pour résultat total/composantes, décisions et grille ajustable, sémantique de l'état à rapprocher des Companions |

## 11. Checklist de recette UI (complément de QA_CHECKLIST)

Tests locaux effectivement exécutés sur snapshots : 
- `node --test audit-src/Encounter/encounter-universal-colors.test.js audit-src/Encounter/encounter-v13-results.test.js` : **20 PASS / 0 FAIL**, inclut la palette, le DOM simulé du résultat, les décisions et composantes typées.
- `node --test audit-src/Kobe/tests/kobe-vfx.test.js audit-src/Kobe/tests/fx-kentaro.test.js audit-src/Kobe/tests/sprite-vfx.test.js` : **9 PASS / 0 FAIL**, vérification du routage FX, Trait de feu après verdict, compatibilité hooks grimoire et pacing sprite.
Ces tests n'établissent ni le rendu de la vraie cascade CSS ni les performances des appareils physiques.

Toutes les assertions ci-dessous sont **CIBLES à exécuter**, pas résultats d'une recette matérielle :

- [ ] UI-01 : action, bonus, réaction, concentration disponibles/utilisées, incapacité et fin de tour sur local + connecté ; vérifier les valeurs calculées par `getComputedStyle` ET libellés, notamment réaction `#E879F9` sur tout composant nouveau ou migré. Les écarts historiques restent tracés jusqu'à migration.
- [ ] UI-02/03 : plusieurs types de dégâts, soin, temporaire, jet social, raté, critique, doublon d'événement ; vérifier une carte visible, aucun dommage présenté comme appliqué avant confirmation et absence FX masquant une décision.
- [ ] UI-04/05 : aucun overflow horizontal; compter scrolls; PV/CA, coût et commande principale accessibles sans défilement dans viewport 1180×820 et réduit ; boutons ≥44px ciblés. Overlay fermé, clavier ouvert, rotation paysage→portrait→paysage.
- [ ] UI-06/07 : attaque favorite, sort à emplacement, bonus, réaction, concentration existante, charge épuisée ; vérifier grimoire après rendu et navigation (liste, filtre, favori, scroll); pas de faux CTA.
- [ ] UI-08 : mesurer clics et parcours unique/multiple connectés et libres (table §4) ; noms longs/identiques, aucune cible / plus de cibles que max, annulation, changement de cible pendant attente, clic rapide double.
- [ ] UI-09 : normal, avantage, désavantage, dé physique, son/vibration/off, renderer sans WebGL ; vérifier total identique sans animation, pas de carte dommage sur jet social.
- [ ] UI-10 : Encounter 55/45 et réglage des colonnes ; 12+ participants, popup grand contenu, sélection cible/initiative, sauvegardes multi et nom long ; aucun masquage de décision en attente.
- [ ] UI-11 : tous les types et états du mapping, asset absent, labels, condition neutralisé, icônes et contrastes ; vérifier sans couleur via sous-titres.
- [ ] UI-12 : 30 actions successives avec FX, navigation pendant effet, coupure reprise, reduced motion, aucun listener/timer permanent additionnel ; consigner p95/frame-time sur matériel réel.
- [ ] UI-13 : même structure et vocabulaire de combat que modèle retenu, palette distincte mais non concurrente des conventions ; captures de référence et cible au même viewport.

Une divergence esthétique P3 peut être acceptée si documentée, mais une information de combat illisible, action inaccessible, fausse disponibilité, superposition qui empêche le verdict, message dommage confondu avec effet appliqué ou perte de données est P1 (P0 si bloque/corrompt l'ensemble de la session). Pour chaque scénario indiquer appareil/browser, commit, étapes, résultat PASS/FAIL/NON TESTÉ, capture ou trace. Une revue source seule ne certifie pas la fluidité réelle.

## 12. Sources immuables et maintenance

Audit réalisé sur snapshots de `main` du propriétaire `bryantoualy-del`. Liens par commit ; naviguer vers les fichiers nommés dans chaque section. Les liens ne désignent pas la dernière version de GitHub Pages déployée.

- [RPG-Connect · 515409b0c492](https://github.com/bryantoualy-del/RPG-Connect/tree/515409b0c492b6539ea6cec35d857d1228fab81c) — [entrée UI de référence](https://github.com/bryantoualy-del/RPG-Connect/blob/515409b0c492b6539ea6cec35d857d1228fab81c/rpg-connect-icon-registry.js)
- [Encounter · bbbcbcca116a](https://github.com/bryantoualy-del/Encounter/tree/bbbcbcca116ab5b166b41d45c3697edf920d65e6) — [entrée UI de référence](https://github.com/bryantoualy-del/Encounter/blob/bbbcbcca116ab5b166b41d45c3697edf920d65e6/combat-view.css)
- [Kobe · dafe92bf4826](https://github.com/bryantoualy-del/Kobe/tree/dafe92bf4826dbd28b9d20ebb153ee2a4eddb5b2) — [entrée UI de référence](https://github.com/bryantoualy-del/Kobe/blob/dafe92bf4826dbd28b9d20ebb153ee2a4eddb5b2/src/ui/play-surface.css)
- [Samoth · 3aa419112ac0](https://github.com/bryantoualy-del/Samoth/tree/3aa419112ac0eace0f73a8e750f9d73939c3d579) — [entrée UI de référence](https://github.com/bryantoualy-del/Samoth/blob/3aa419112ac0eace0f73a8e750f9d73939c3d579/samoth-subzero-theme.css)
- [Brackmard · 6fdb94104486](https://github.com/bryantoualy-del/Brackmard/tree/6fdb94104486536bfb01fa95fcc7feb801cf3868) — [entrée UI de référence](https://github.com/bryantoualy-del/Brackmard/blob/6fdb94104486536bfb01fa95fcc7feb801cf3868/companion-turnbar.css)
- [Igor · 76441816b7e9](https://github.com/bryantoualy-del/Igor/tree/76441816b7e9eb8d875b429d54e4f9b161da27e0) — [entrée UI de référence](https://github.com/bryantoualy-del/Igor/blob/76441816b7e9eb8d875b429d54e4f9b161da27e0/igor-ui.js)
- [Foof · 2745a7724f34](https://github.com/bryantoualy-del/Foof/tree/2745a7724f34f556ca17f461c40afe951d13a105) — [entrée UI de référence](https://github.com/bryantoualy-del/Foof/blob/2745a7724f34f556ca17f461c40afe951d13a105/dist/observatoire.css)
- [Kentaro · 869dd850618f](https://github.com/bryantoualy-del/Kentaro/tree/869dd850618ff574de6df0c8feadbf152fd8368e) — [entrée UI de référence](https://github.com/bryantoualy-del/Kentaro/blob/869dd850618ff574de6df0c8feadbf152fd8368e/kentaro-modern-ui.js)
- [Rufus · 0f2ccd163c25](https://github.com/bryantoualy-del/Rufus/tree/0f2ccd163c25121bd014f1bd40c49f0ce8168adb) — [entrée UI de référence](https://github.com/bryantoualy-del/Rufus/blob/0f2ccd163c25121bd014f1bd40c49f0ce8168adb/rufus-combat-v2.css)
- [Zephyr · 59f89b451d8d](https://github.com/bryantoualy-del/Zephyr/tree/59f89b451d8db85677979098ad4ebb8bee9ddd85) — [entrée UI de référence](https://github.com/bryantoualy-del/Zephyr/blob/59f89b451d8db85677979098ad4ebb8bee9ddd85/zephyr-titan-layout.css)
- [Nans · 968dc616660e](https://github.com/bryantoualy-del/Nans/tree/968dc616660e2383e4257c1c471acb968c7a1f35) — [entrée UI de référence](https://github.com/bryantoualy-del/Nans/blob/968dc616660e2383e4257c1c471acb968c7a1f35/nans-v2.css)
- [Wonq · 52f22fb0629e](https://github.com/bryantoualy-del/Wonq/tree/52f22fb0629e343f03a352720ae5721c5ae0abaf) — [entrée UI de référence](https://github.com/bryantoualy-del/Wonq/blob/52f22fb0629e343f03a352720ae5721c5ae0abaf/index.html)
- [Pik · 4fd9a6cd53d1](https://github.com/bryantoualy-del/Pik/tree/4fd9a6cd53d1efc39d4c4a550170aad85c3a9397) — [entrée UI de référence](https://github.com/bryantoualy-del/Pik/blob/4fd9a6cd53d1efc39d4c4a550170aad85c3a9397/index.html)
- [Silas · f33fd9fd08db](https://github.com/bryantoualy-del/Silas/tree/f33fd9fd08db4ccb74eb3c692df308064d313aa3) — [entrée UI de référence](https://github.com/bryantoualy-del/Silas/blob/f33fd9fd08db4ccb74eb3c692df308064d313aa3/index.html)
- [Tuskhan · 80994c159527](https://github.com/bryantoualy-del/Tuskhan/tree/80994c15952717562b65aea205f6d29c0ea605ee) — [entrée UI de référence](https://github.com/bryantoualy-del/Tuskhan/blob/80994c15952717562b65aea205f6d29c0ea605ee/index.html)
- [Pilot20 · 9f650529f4a8](https://github.com/bryantoualy-del/Pilot20/tree/9f650529f4a8f219072ad263e15f5b0ccff92256) — [entrée UI de référence](https://github.com/bryantoualy-del/Pilot20/blob/9f650529f4a8f219072ad263e15f5b0ccff92256/web/app/companion.js)

Preuve de duplication : les manifestes Git des commits ci-dessus montrent un même blob pour `rpg-connect-client.css`, `companion-feedback.css`, `rpg-journal-ui.js` sur les clients modernes (Kobe chemins `src/companion/`), même blob `rpg-multi-target-ui.js` sur sept clients ; plusieurs blobs de résultats et de dés. Mutualiser d'abord les modules strictement identiques, puis converger les variantes avec tests et documenter toute exception. Le renderer par défaut de dés et de carte de résultat ne doit pas être forké pour personnaliser uniquement la palette.

**Limites** : audit statique du HTML/JS/CSS des snapshots. Les branches déployées, la vraie cascade calculée en navigateur (y compris classes dynamiques), le rendu des assets binaires et le ressenti sur appareils physiques ne sont pas certifiés ; les dépendances historiques chargées à distance par certains bootstraps nécessitent une recette séparée. Les seuils de densité, performance et clics marqués CIBLE sont proposés et non des mesures antérieures. Aucun changement de code applicatif, contrat, DA ou comportement n'est autorisé dans cette mission. Toute modification de standard doit mentionner l'ID UI concerné, la justification, la preuve, l'impact multi-Companions et le résultat QA.

---

## Amendement normatif V1.1 — MRC-03 · ergonomie tactile

Deux niveaux obligatoires, adaptés à la ressource et au profil :
- **Correction rapide** : valeur courante/max lisible, + et − accessibles depuis combat/ressources (slots par niveau/pool inclus), sans changement d'écran imposé ni confirmation répétitive. États, concentration et économie d'action ont des contrôles explicites adaptés. Correction en un tap lorsque le contrôle est affiché, feedback immédiat ; désactiver clairement les bornes, permettre l'inverse immédiatement. Distinguer visuellement correction manuelle et lancement/activation pour éviter les erreurs.
- **Édition avancée** : mode dédié et identifiable pour saisir valeurs/max, CA, ajouter/retirer ressources et sorts, modifier préparation et données du grimoire. Afficher les contraintes et la provenance, valider les saisies ; demander confirmation uniquement pour opération destructive, conflit ou conséquence irréversible. Fermer/revenir au combat sans perdre contexte, filtre, scroll, cible ni sélection valide.

Cibles tactiles idéalement ≥44×44 CSS px, zones séparées, libellés accessibles, contraste et états indisponibles explicites ; ne pas réduire la lisibilité à la couleur. Tester iPad Air 5 paysage 1180×820 et zone utile réelle Safari/PWA, sans clipping ni scrolls imbriqués ; Encounter Samsung S7 FE pour les états partagés ou contrôles autorisés. Préserver la DA de chaque Companion, les conventions de résultat/action et réaction magenta #E879F9 (A5). La correction n'émet pas de FX de lancement, ne déclenche pas de dé ni de ciblage. Afficher sauvegarde/erreur et, uniquement pour états partageables, statut de synchronisation/incertitude ; ne pas afficher de succès trompeur après déconnexion. Préserver l'autonomie offline.

Recette obligatoire [QA_CHECKLIST](QA_CHECKLIST.md) MRC-05 ; règles et autorité voir [GAME_STANDARDS](GAME_STANDARDS.md) et [PROTOCOL](PROTOCOL.md).

## Amendement V1.2 — Spell Resolution & Combat Flow

Appliquer SR-01 et SR-05. Une action principale, une séquence FX puis une carte, avec des résultats Échec/Réussite informatifs. Préserver la DA et la lisibilité à 1180 × 820. Voir le [standard V1.2](SPELL_RESOLUTION_V1.2.md).


## Design System V1.0 — DS-CAR

Appliquer le [composant Caractéristiques, maquette A](DESIGN_SYSTEM_CHARACTERISTICS_V1.0.md) aux nouveaux Companions et aux migrations autorisées. Rufus est le pilote ; conserver les DA et règles individuelles.
