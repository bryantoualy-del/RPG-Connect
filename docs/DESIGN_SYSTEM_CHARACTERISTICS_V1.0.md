# RPG Connect Design System V1.0 — Caractéristiques (DS-CAR)

Décision Bryan du 30/12/2026 : maquette A approuvée, Rufus pilote. Companions et Encounter constituent le périmètre cible (Sylas et Pik Ekrok exclus). La migration des autres applications exige une validation séparée du pilote. Ce standard complète V1.1 MRC et V1.2 SR, sans modifier leurs règles ni le protocole.

| ID | Exigence normative |
|---|---|
| DS-CAR-01 | Panneau permanent à droite de l'identité/vitals en paysage 1180 × 820. Six cartes verticales dans l'ordre FOR, DEX, CON, INT, SAG, CHA ; pictogramme et score en haut, boutons Test puis JDS en dessous. Titre Caractéristiques seul ; aucune légende JDS maîtrisé redondante. |
| DS-CAR-02 | Gold Icon Pack V1.0.1 : force poing nu, dextérité main, constitution torse, intelligence cerveau anatomique, sagesse œil, charisme bouche. Source `assets/icons/gold/v1.0.1/manifest.json`. WebP locaux versionnés pour autonomie ; aucune URL distante à l'exécution, aucun emoji. |
| DS-CAR-03 | Score, modificateur signé du test et du JDS calculés par la source de vérité native du personnage (équipement, effets et règles maison inclus). Deux commandes distinctes, libellés accessibles complets ; conserver le flux de résolution natif, sans nouveau coût ni modification de données. Mettre en évidence le JDS maîtrisé (pas le Test), avec indication accessible non uniquement colorée. |
| DS-CAR-04 | Deux cibles ≥44 × 44 CSS px au viewport cible ; pas de débordement, chevauchement ni réduction du parcours combat. Marge intérieure horizontale de 4 px supplémentaire pour l’abréviation et le score. À largeur insuffisante, privilégier la grille adaptative existante plutôt que masquer les commandes. Conserver thèmes, bordures et textures du personnage via tokens ; assets dorés non recolorés. |
| DS-CAR-05 | Réutiliser le module CSS versionné `design-system/characteristics/v1.0.1/characteristics.css`, épingler la version et copier les 6 WebP depuis la source ; l'adaptateur natif fournit données/événements. Vérifier les hashes, cache offline, contraste, focus, accessibilité et alignement. |
| DS-CAR-06 | Recette : test et JDS des six cartes, valeurs positives/négatives, maîtrise, équipement/effets, résultat sans dépenses, reload/offline, état connecté et Table Libre ; vérifier l'absence de régression du cockpit à 1180 × 820 et viewport réduit. Distinguer vérifications statiques, navigateur et iPad physique. |

## Politique de bibliothèque

Best of Ecosystem, Reuse First et Zero Emoji pour tout composant nouveau ou migré. Qualifier les assets autorisés avant toute intégration ; pour les sorts, utiliser la collection uniforme fournie par le MJ uniquement si les droits d'utilisation et de redistribution sont établis (ne pas redistribuer des assets tiers non autorisés). Les halos, textures et accents sont propres aux personnages. États, éléments, navigation, commandes et badges action/bonus/réaction déjà validés restent inchangés ; réaction #E879F9. Aucune migration globale implicite.

## Contrat CSS

Conteneur `.rpg-ds-characteristics` + cartes `.rpg-ds-characteristic`. En-tête `.rpg-ds-characteristics-heading` ; pictogramme `.rpg-ds-characteristic-icon` décoratif (alt vide), abréviation et score dans `strong`, puis deux boutons natifs (Test / JDS). Attribut `data-proficient=true` pour identifier la maîtrise, `aria-label` des boutons précise le type et la caractéristique. Les callbacks et les données restent dans le Companion. Les tokens CSS `--rpg-car-*` permettent l'adaptation à la DA sans fork. Ne pas copier des règles métier dans le composant.

Source du pack : [PR #17](https://github.com/bryantoualy-del/RPG-Connect/pull/17), fusion `def9b6bda35aec87d57fffce589058dd0045792a`. La recette pilote puis l'accord de Bryan conditionnent toute migration.

Amendement du 30/12/2026 : suppression de la légende de maîtrise et marges des cartes renforcées ; bleu des JDS maîtrisés inchangé. Expertise et standardisation Social reportées, hors périmètre.
