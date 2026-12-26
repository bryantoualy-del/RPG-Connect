# RPG Connect — GAME_STANDARDS V1.0.1

**Amendement normatif V1.1 — Manual Resource Control (20/12/2026) :** voir la section finale de ce document. La baseline V1.0.1 ci-dessous reste historique ; les exigences MRC approuvées complètent les décisions A1–A6.

**Date :** 18 décembre 2026 · **Statut :** référentiel de reverse-engineering ; révision v1.0.1 avec arbitrages A2 et A4 validés, sans changement de règles.

## 0. Contrat de lecture

- **[V] Vérifié** : comportement repéré dans le code des branches `main` figées ci-dessous. Analyse statique sauf tests explicitement indiqués dans §12.
- **[D] Divergence** : comportements différents ; ne pas corriger dans cette mission documentaire.
- **[C] Cible** : recommandation de convergence, **pas** un comportement déjà implémenté.
- **[A] Arbitrage** : décision du propriétaire requise avant changement de règle.
- **[DÉCISION A4]** Bryan a validé le 18/12/2026 la conservation de toutes les variantes actuelles des règles de sorts et du coût des actions. Cette décision prime sur toute suggestion [C] de généralisation comportementale : mutualiser l'interface et les mécanismes techniques, conserver les règles, préconditions, instant d'engagement, annulations, consommations et recharges natifs. Une divergence documentée n'est ni une règle universelle ni une autorisation de corriger un bug ; soumettre toute modification de comportement à un nouvel arbitrage explicite.
- « Référence » désigne la meilleure base locale pour une mécanique, pas un modèle à recopier en bloc. Les numéros de ligne se rapportent aux versions ci-dessous.

| Application | Commit de référence (main) |
|---|---|
| RPG-Connect | [515409b0c492](https://github.com/bryantoualy-del/RPG-Connect/tree/515409b0c492b6539ea6cec35d857d1228fab81c) |
| Encounter | [bbbcbcca116a](https://github.com/bryantoualy-del/Encounter/tree/bbbcbcca116ab5b166b41d45c3697edf920d65e6) |
| Kobe | [dafe92bf4826](https://github.com/bryantoualy-del/Kobe/tree/dafe92bf4826dbd28b9d20ebb153ee2a4eddb5b2) |
| Samoth | [3aa419112ac0](https://github.com/bryantoualy-del/Samoth/tree/3aa419112ac0eace0f73a8e750f9d73939c3d579) |
| Brackmard | [6fdb94104486](https://github.com/bryantoualy-del/Brackmard/tree/6fdb94104486536bfb01fa95fcc7feb801cf3868) |
| Foof | [2745a7724f34](https://github.com/bryantoualy-del/Foof/tree/2745a7724f34f556ca17f461c40afe951d13a105) |
| Igor | [76441816b7e9](https://github.com/bryantoualy-del/Igor/tree/76441816b7e9eb8d875b429d54e4f9b161da27e0) |
| Kentaro | [869dd850618f](https://github.com/bryantoualy-del/Kentaro/tree/869dd850618ff574de6df0c8feadbf152fd8368e) |
| Rufus | [0f2ccd163c25](https://github.com/bryantoualy-del/Rufus/tree/0f2ccd163c25121bd014f1bd40c49f0ce8168adb) |
| Nans | [968dc616660e](https://github.com/bryantoualy-del/Nans/tree/968dc616660e2383e4257c1c471acb968c7a1f35) |
| Zephyr | [59f89b451d8d](https://github.com/bryantoualy-del/Zephyr/tree/59f89b451d8db85677979098ad4ebb8bee9ddd85) |
| Wonq | [52f22fb0629e](https://github.com/bryantoualy-del/Wonq/tree/52f22fb0629e343f03a352720ae5721c5ae0abaf) |
| Silas | [f33fd9fd08db](https://github.com/bryantoualy-del/Silas/tree/f33fd9fd08db4ccb74eb3c692df308064d313aa3) |
| Tuskhan | [80994c159527](https://github.com/bryantoualy-del/Tuskhan/tree/80994c15952717562b65aea205f6d29c0ea605ee) |
| Pik | [4fd9a6cd53d1](https://github.com/bryantoualy-del/Pik/tree/4fd9a6cd53d1efc39d4c4a550170aad85c3a9397) |
| Pilot20 | [9f650529f4a8](https://github.com/bryantoualy-del/Pilot20/tree/9f650529f4a8f219072ad263e15f5b0ccff92256) |

## 1. Deux modes, deux responsabilités : invariant numéro 1

[DÉCISION A2] Table Libre prioritaire pour les futurs Companions ; maintenir Guidé pour les anciens profils qui le supportent. Le support Guidé n'est pas imposé aux nouveaux profils. Préserver la séparation des autorités et le fonctionnement local.

[V] Encounter initie les modes `table-free` (par défaut) et `guided` (`rpg-connect-mj.js:3,837`). Le bus V5 applique réellement cette séparation dans `RPG-Connect/rpg-table-policy.js:1–50`, `rpg-connect-server.js:60,69`. Ne pas confondre historique des contrats guidés et contrat actif.

| Fonction | Autonome / Table Libre | Guidé (clients qui le supportent) |
|---|---|---|
| Jet, résultat, ressource, journal privé | Joueur ; état local | Le Companion garde ses coûts ; résolution ciblée au MJ |
| Attaques, JdS hostiles, défenses | Annonce et jugement à la table ; aucun effet adverse automatique via le bus | Encounter valide touche/JdS, applique dégâts effectifs et états ; résultat corrélé |
| PV, temporaires, CA, états personnels | Companion publie projection de son état ; correction personnelle | Autorité santé Encounter si négociée ; attendre le retour avant mutation locale |
| Initiative / tour partagé | MJ organise les tours, reçoit initiative et demande de fin ; tour local disponible | MJ organise les tours, les demandes et résolutions |
| Connexion perdue | Autonomie conservée, projection signalée périmée ; confirmer oralement | Ne pas convertir silencieusement une transaction autoritative en opération locale |

[V] Table Libre n'autorise que `initiative:rolled` et `turn:end-request` côté joueur (les autres events reçoivent `local-only`). Côté MJ, whitelist `state:sync`, `targets:set`, `target:clear`, `message:gm`, `initiative:request`, `initiative:retry`, `turn:grant`, `turn:close`, `defense:turn-ended`. La projection `tacticalState` transmet PV/CA/états/concentration booléenne et disponibilités action/bonus/réaction, **pas** les détails du grimoire ou inventaire. PV/CA ennemis masqués sauf opt-in serveur. Exceptions prévues : Bénédiction de Zephyr, inspiration Kobe vers trois bénéficiaires nommés (voir §8).

[V] Kobe `src/kobe/connect.js:97–102,254–255` et Foof `dist/connect.js:57–60,132–153` exigent Table Libre, tandis que la famille CompanionAPI / RPGTable maintient l'adaptation à deux modes. Wonq utilise son client `rpg-connect.js`. Ne pas remettre les messages `attack:damage` / `save:request` sur le réseau Table Libre pour marger sur Guidé.

[C] Conserver deux adaptateurs explicites ; aucun changement d'autorité implicite sur reconnexion. L'application doit afficher « résultat calculé / annoncé » et non « dégâts appliqués » si elle n'a pas d'acquittement d'autorité d'application. Voir [PROTOCOL.md](PROTOCOL.md) pour le wire format canonique.

## 1.1 Données invariantes et matrice des capacités

[C] Avant création d'un personnage, relire la fiche, le niveau, la progression, les objets, l'édition et les règles maison validées. Créer une entrée par capacité (aucun montant, déclencheur, durée ou recharge hérité arbitrairement d'un autre personnage).

```js
// Schéma conceptuel CIBLE (pas le contrat WebSocket).
const capability = {
  id: "fire-bolt", source: "fiche / règle / objet", action: "action",
  cost: {slot: 0}, prerequisites: ["peut agir", "composantes"],
  roll: {kind: "attack", bonus: 9}, target: {mode: "single", max: 1},
  damage: [{count: 2, sides: 10, flat: 0, type: "feu"}],
  concentration: false, duration: {kind: "instant"},
  refresh: "none", effects: [], levelScaling: [] // spécifique à la fiche
};
```

[V] Kobe sépare déjà le catalogue `src/kobe/spell-catalog.js:1–39` (règles 2014 explicites, composantes, économie, maxTargets, attaque, JdS, scaling) et le moteur `src/kobe/spells.js`. Foof sépare `dist/catalogue.js` et `dist/moteur.js`. Samoth mélange données et logique dans `companion.js`. Brack sépare partiellement UI, bridge et logique inline ; Igor sépare `igor-data.js` et `igor.js`. Pilot20 propose un moteur et un modèle de session (`src/engine.js`, `src/character/session.js`) à étudier avant toute mutualisation, sans supposer un remplacement drop-in.

## 2. Économie d'action et transaction

### 2.1 Sens du booléen — piège de portage

| Moteur [V] | Valeur initiale | Sémantique |
|---|---|---|
| Kobe `src/kobe/model.js:5–14` | `{actionAvailable:true,bonusAvailable:true,reactionAvailable:true,movementRemaining:9}` | true = disponible |
| Foof `dist/moteur.js:9–16,44–54` | `{action:true,bonus:true,reaction:true,movement:speed}` | true = disponible |
| Samoth `companion.js:43,111,138` | `{action:false,bonus:false,reaction:false,move:false}` | true = consommée |
| Brack `index.html:494–497,530–533` / Igor `igor.js:11–20,74–86` | `used:{action:false,bonus:false,reaction:false}` | true = consommée ; sous-compteur d'attaques |
| Wonq `rpg-connect.js:52–61` | `turn:{action:!S.econ.action,...}` | inversion explicite à la publication |

[C] Le modèle partagé doit signifier « disponible » comme sur le wire `turn.action/bonus/reaction` ; adapter le moteur natif. Une disponibilité d'action ne signifie pas que chaque attaque consomme une action entière. Action Attaquer de Brack = 3 frappes ; Igor = 2 ; une action non-attaque peut consommer le reliquat. Fougue = action supplémentaire avec compteur et recharge propres, pas une action bonus. Mouvement = budget numérique métier, indépendamment du booléen de publication (non exposé par le bus V5).

### 2.2 Prévalidation, résultat, coût

[V] Kobe `src/kobe/engine.js:6–15,108–120` : `transition(state,command,context={})` (commande avec id, actorId, origin, expectedRevision). Snapshot et clone, contrôle revision, reçu idempotent et fingerprint ; rejet sans mutation ; journal borné 300, undo local. `spell-cast` consomme l'action et l'emplacement, puis crée une `pendingResolution` ; verdict hors transaction suivante.

[V] Foof `dist/moteur.js:260–284,385–401` : `transition(state,type,payload={},rng=die)` sur clone ; `prepare-attack` verrouille un jet et son identifiant **sans** consommer ; `cancel-attack` efface et `resolve-attack` consomme une fois. Le coût et le journal existent après résolution. Replays explicites sur les tours, pas de registre générique de commandes comparable à Kobe.

[V] Samoth `companion.js:110–112,136–138` transaction mutante avec snapshot. Brack `index.html:493–504` et Igor `igor.js:206–248` dépensent attaque/réaction (et Igor une javeline lancée) avant confirmation de touche.

[C] Garde d'exécution cible (respecter A4 : aucune modification des conditions, annulations et coûts natifs sans arbitrage) : actor capable, tour valide (sauf réaction licite), coût disponible, cibles admissibles, préconditions spécifiques, absence d'opération incompatible en attente. Interdire double clic/deuxième résolution ; conserver les dés obtenus. Distinction : prévisualisation annulable sans coût ; engagement de jeu réalisé non remboursé en cas de raté, JdS réussi ou immunité ; refus technique avant engagement sans coût ; annulation d'une action engagée seulement par correction explicite journalisée. Ne pas permettre la relance opportuniste d'un jet connu. Aucune animation ne décide ni ne retarde le coût.

[DÉCISION A4] Conserver le moment natif de l'engagement des attaques et les annulations actuellement autorisées par chaque profil (Foof et Kobe divergent). Utiliser la transaction Kobe comme référence technique d'idempotence et le pending Foof comme exemple de reprise, sans déplacer le débit ni modifier l'annulation. Toute correction de comportement nécessite un nouvel arbitrage.

### 2.3 Sort en action bonus/réaction

[V] Kobe `src/kobe/spells.js:31–62,164–175` : après un sort bonus, seulement un sort de niveau 0 à durée d'incantation immédiate en action ; si un sort de niveau en action est déjà lancé, bloque sort bonus. `combat.js:30–42,67–68` même garde Majesté / Injonction. Samoth `companion.js:136–138` : exception maison explicite `house-l1` pour métamagie Accéléré appliquée à un sort N1, dans les deux ordres ; coûts Quick 2 SP, Twin niveau ou 1, Heighten 3, Empower 1. Foof `dist/moteur.js:111–116` vérifie préparation, slot, concentration, économie, mais n'a pas les drapeaux `bonusSpell/leveledAction`. Cette absence n'est pas une règle maison.

[DÉCISION A4] Conserver les règles de sorts existantes par profil : édition 2014 attestée pour catalogue Kobe, exception Samoth N1 attestée dans code uniquement, absence de garde équivalente Foof. Ne pas généraliser l'exception Samoth ni introduire une garde Foof sans décision spécifique ; l'édition de campagne globale n'est pas arbitrée. Réaction hors tour autorisée si déclencheur et ressource valides ; Foof `economyReason` le prévoit explicitement ; le modèle générique de dépense Kobe l'autorise (`engine.js:50–61`) mais `spellAvailability` exige phase active.

## 3. Début et fin de tour

[V] Famille classique : `rpg-turn-start.js:3–20` (Brack/Samoth, variantes), accepte seulement phase `fight`, acteur correct, non markerOnly, combatId/participantId valides, révision entière positive; garde un marqueur par participant `[combatId, round, participantId, revision]`, ignore même combat et révision inférieure/égale ; reset natif via bridge, ressource/état sync. Gestion dragon Samoth et spectre Kentaro spécifique. `rpg-table-session.js:35–62` intercepte boutons en Table Libre, maintient `rpgLocalTurnEnded`; fin locale une fois, demande réseau seulement acteur propriétaire actif et contexte frais ; nouveau tour local distinct encore possible.

[V] Kobe `src/kobe/engine.js:63–78` associe tour à `startRevision+1`, combatId, epoch; `net-[a-f0-9]{64}` si tour partagé requiert GM ; reset économie/dégâts et drapeaux de sorts, avance 6 s, expiration effets, réaction restaurée au début. `combat.js:98` fin seule, réaction reste utilisable ; `turn-next` combine fin et début local ; `connect.js:159–162` évite reçu déjà traité. Avance manuelle détache `tableKey`. Foof `dist/moteur.js:247–257,342–353` : ferme, nettoie pending non-réaction, restaure, avance 6 s ; mémorise révisions par scope et clé jusque 250 ; fin idempotente. Wonq `rpg-connect.js:79–83` : garde clé et historique.

[V] Samoth `companion.js:299` : le bouton natif fait passer Samoth → dragon si invoqué, puis dragon → Samoth ; esquive si dragon sans ordre ; expire objets animés après 1 minute gérée par rounds en non-authoritative. Brack/Igor `index.html:530–533` et `igor.js:480–519` : reset frappes, dégâts, économie, marqueurs uniques du tour ; nouveau combat conserve PV et ressources.

[C] Séquence déterministe : réception début du tour canonique → vérifier ID+revision → fin/expiration effets antérieurs si nécessaire → appliquer effets de début → réinitialiser action/bonus/réaction/mouvement/attaques et dégâts du tour **une fois** → journal/sync. Fin : interdire action/bonus ordinaires, garder réaction, expirer seulement effets de fin, émettre demande au MJ une fois (ne jamais avancer Encounter directement). En offline ou hors tour partagé, nouvelle frontière locale explicite et distincte. Un repère de groupe/initiative n'est pas forcément un vrai début de tour. Ne pas réinitialiser l'économie sur chaque sync ni à chaque relecture après reload.

[A] Politique UX : bouton unique contextuel « Fin du tour » / « Nouveau tour local » (Kobe) ou deux actions (turnbar classique) ; préserver l'autonomie mais empêcher double reset silencieux. Choisir règle de réactivation lors d'un tour local manuel pendant un tour partagé.

## 4. Dés, attaque et sauvegarde

### 4.1 Entrée canonique

[V] Kobe `src/kobe/social.js:11–16` vérifie d20 entiers 1–20, 1 dé normal, 2 pour adv/dis, choisit max/min, bonus pris de la fiche. Foof `dist/moteur.js:36–43,299–308` : mode manual (1 d20) ou valeurs physiques distinctes optionnelles, RNG injectable ; épuisement adapte le mode. Samoth `companion.js:135` et Igor `igor.js:194–230` proposent manuel et modes. Les modes réseau guidés abrégés `adv/dis` ne sont pas forcément ceux du moteur interne Kobe (`advantage/disadvantage` pour attaques).

[C] Interface logique commune : `{mode, dice, natural, bonus, modifiers:[{source, value}], total}`. `normal`: 1d20 ; `adv`: max des 2 ; `dis`: min ; si avantage et désavantage s'annulent, 1d20. Les dés physiques conservent les mêmes règles et bornes, le mode manuel n'est pas un bonus. Le modificateur appartient à la fiche, séparation dé brut/bonus/effet/jdS. Jet social privé ne consomme aucune action ni ne traverse Table Libre, sauf action de classe spécifiée ou initiative demandée.

### 4.2 Attaque — parcours cible

| Étape | Table Libre / autonome [C] | Guidé [C] |
|---|---|---|
| 1. Sélection capacité | Lancer depuis combat ou grimoire | Même |
| 2. Cible | « Cible annoncée » par défaut, identité seulement si effet suivi nécessaire | ID Encounter existant ; ouvrir picker seulement si absent/invalide |
| 3. Jet | Dé+bonus, adv/dis, manuel optionnel | Idem, effets actifs pris en compte |
| 4. Verdict | 1 naturel raté / 20 critique ; sinon Touché/Raté, MJ oral | Demande Encounter, décision et retour corrélés |
| 5. Résultat | Carte typée avec dés, total et détail ; aucune mutation ennemie implicite | Dégâts par composants puis ajustement officiel, une seule fois par attaque/cible |

[V] Kobe `src/ui/spell-ui.js:310–341` : Trait de feu +9, 2d10, boutons Raté/Touché (un bouton bloqué sur nat1/20), 4d10 critiques ; moteur `spells.js:379–393` vérifie nat1/20 et critique exceptionnel confirmé. Foof `dist/app.js:223–273` préparation puis verdict, alternative CA manuelle ; son moteur `moteur.js:275–284,64–82` valide verdict parmi hit/miss/critical mais ne force pas nat1/20 au niveau moteur, contrairement à Kobe. Igor `igor.js:235–245,257–262` auto-raté sur 1 et auto-hit critique 20 hors guidé, critique = nombre de dés doublé sans doubler FOR +5. Brack possède `rpg-connect-client.js` via bridge et `index.html:500–506` avec `attack:rolled`, `attack:miss`, `attack:damage`.

[C] Préférer pour les attaques simples le parcours Kobe, et pour attaques multiples le découpage martial Brack/Igor. Contrôle du nat1/20 au moteur (pas seulement boutons). Critique double dés de dégâts éligibles, pas modificateur fixe ; intégrer exception confirmée d'état/objet. Raté = zéro, coût de l'attaque gardé si engagement consommé. Aucune saisie CA ennemie obligatoire en Table Libre.

### 4.3 Sauvegarde

[V] Guidé : `Encounter/rpg-save-authority.js:10–31,33–48`, `createRPGSaveAuthority` normalise références, déduplique IDs ; un `actionId`, un `baseSaveId`, clé par cible `baseSaveId:targetId` en multi. CG : acteur lance dés de dégâts partagés (si demandé), MJ jette pour chaque cible avec caractéristique effective, avantage/désavantage/échec auto, compare `total>=dc` ; applique effet selon réussite/échec, immunité et composantes de dégâts. Résultat `rawDamage/requestedDamage/effectiveDamage`, détails et conditions ; ledger rejoue résultat au lieu d'appliquer deux fois.

[V] Table Libre : Kobe `src/ui/spell-ui.js:331–341` lance les sorts de JdS en mode annonce (sans targetIds, DD17 et brut annoncé). Foof `dist/app.js:295–311,313–349` propose échec/réussite directe, groupe mixte échecs/réussites/immunités et option jet avec modificateur ; max 16 pour zone UI ; moteur `moteur.js:117–153` unique tirage partagé, demi-dégâts arrondi inférieur, résistance/vulnérabilité déclarées par cible, états locaux sur échec. Samoth `companion.js:164–184,357` : saisit nombres d'échecs/réussites en local (jusqu'à 50 selon formulaire), ou délègue à Encounter ; DD18, composants distincts froid/contondants/radiants. Attention aux sorts à règle non standard (désintégration par ex. dans le code Samoth).

[C] Un JdS ne demande pas le nom de 10 ennemis si les nombres d'échecs/réussites suffisent ; proposer deux verdicts directs pour mono, trois compteurs pour zone si résultat distinct ; champ immunité et défenses en détail. Calculer `damageOnFail=raw`, `damageOnSuccess=halfOnSuccess?floor(raw/2):0`, sauf spécification explicite. La décision cible par cible reste possible sous guidé. Toujours distinguer « total cumulé » de « par cible ». Pour les capacités à réserve de PV (Foof Sommeil : `moteur.js:155–167`) saisir PV/immunités et résoudre ordre croissant ; ce n'est pas un JdS. Pour les effets avec cible durable (Suggestion, concentration suivie) permettre un identifiant local explicite, jamais obligatoire pour dommages ponctuels.

[A] Kobe annonce les bruts plutôt que demande systématiquement les nombres ; Foof est plus explicite sur la résolution de groupe. Retenir la variante de groupe minimale Samoth/Foof en option, pas rendre le parcours Kobe plus long sur sort instantané simple.

## 5. Ciblage, résolution et données de dégâts

[V] `Brackmard/rpg-multi-target.js:7–17,38–68,73–80` (module répandu) : `single`, `multi`, `all-selected`; maxTargets=1 en mono, autre max positif ou null ; conserve ID stables et élimine cibles disparues, borne nombre. `requestSave` exige au moins une cible, émet `saveId`, `actionId`, `parentActionId`, `targets`, `damageRollMode:'shared'`. `rpg-health.js:27–30` pour alliés filtre/choisit entre min/max, sélection self directe. Encounter `app.js:695–697` distingue type de relation et cibles éligibles.

[C] Cible d'effet personnel = soi sans menu ; cible unique hostile guidée = ID actif validé ; plusieurs = picker multi par ID unique ; Table Libre = annonce, nombre, identité si suivi durable. Ne jamais identifier par le seul nom en Guidé (deux gobelins du même nom). Vérifier disparition, camp, type, immunité et portée sous le contrôle du MJ. Pour Table Libre, jamais exploiter automatiquement une CA/PV adverse non publiée.

### Composants typés et réconciliation

[V] Exemples réellement émis/utilisés (structures reprises de `Igor/igor.js:275–283` et `Samoth/companion.js:184`, valeurs illustratives ; pas une capture runtime) :

```js
// Guidé — capture logique d'une attaque d'Igor, ID illustratif.
CompanionAPI.emitLocal('attack:damage', {
  attackId: eventId, amount: total,
  components: [{amount: total, type: weapon.type}]
}, eventId + ':damage');
// Guidé — structure de requête JdS de Samoth.
const networkSavePayload = {
  ability: s.save, dc: 18, source: s.name,
  targetMode: s.targetMode || 'single', damageRollMode: 'shared',
  halfOnSuccess: !!s.half, damage: full,
  damageType: components.length === 1 ? components[0].type : 'mixte',
  components, condition, spellLevel: s.lv,
  saveMode: meta === 'heighten' ? 'dis' : 'normal'
};
```

[V] Formats UI natifs hétérogènes : Igor `damages:[{amount,type,formula,bonus,dice}]`/ `attack:{dice,mode,bonus,extra,total,critical}` (`igor.js:230,257–262`), Foof `marks:[{type,damage,dice,formula,target,detail}]` convertis en `damages` par `dist/app.js:50–53`; Samoth `structuredResult` avec `potential:true`. Ces structures de rendu ne sont pas un contrat réseau en elles-mêmes.

[V] Guidé `Brackmard/rpg-effective-damage.js:14–38` conserve baseline/raw par attaque, puis remplace crédit local par effectif (delta), par cible une seule fois, ignore ancien tour/après undo. Le vocabulaire « dégâts par tour » peut donc être brut annoncé en Table Libre et effectif en Guidé. Le message résultat doit rendre ce distinguo visible.

[C] Une composante par type (et par source si nécessaire) : ne pas fusionner froid et radiant avant résistance. Carte résultat commune (voir [UI_STANDARDS.md](UI_STANDARDS.md)), modificateurs affichés, raté 0, par cible vs total, aucune unité ambiguë. Exemple test : 11 feu + 8 froid contre résistance feu => 5+8=13 avant absorption ; sur JdS demi-dégâts appliquer division par composante selon politique Encounter (actuellement `requestedFor` individuel), pas double division cachée.

## 6. PV, soins, temporaires, mort/stabilisation

[V] Encounter `app.js:447–453` : immunité 0, résistance et vulnérabilité s'annulent, résistance floor(x/2), vulnérabilité x2 ; absorbe d'abord temporaires, PV min0 ; soins max PV. Module autoritatif Guidé `rpg-health-authority.js:10–41,54–83` : actionId/fingerprint + ledger, combat actuel, acteur/cibles amis vivants, distincts (1–6 sauf Ancre), source, montant positif entier ; refuse soins ordinaires sur mort, vérifie exceptions Revivifier/jugement, restriction Voile spirituel. Temporaires non cumulés par défaut garde plus grand et source, remplacement explicite sinon ; effets de PV max avec ID/durée, expiration. Le chemin quickbar `applyHealMany` n'effectue pas les mêmes gardes que `resolve` : ne pas présumer un contrôle de statut vital identique.

[V] En Guidé, `Brackmard/rpg-health.js:32–48` : réserve coût/undo, persiste avant transmission, restitue delta si refus sauf économie d'ancien tour, restaure réservation après reload. Le résultat est corrélé à actionId, pas recalculé localement.

[V] Kobe `src/kobe/engine.js:47–49` et `health.js:10–28` : absorption des temp, soin clamp, temporaires par max, guérison à >0 reset death ; correction explicite permet édition temp. `combat.js:26–29,100` : 0 PV rompt concentration, perte massive résiduelle ≥ max PV = mort ; dégâts à 0 PV ajoutent 1 échec ou 2 critique ; d20 naturel 20 revient à 1 PV, 1 ajoute 2 échecs, ≥10 succès, 3 succès stable et compteur reset, 3 échecs mort. Foof `dist/moteur.js:90–109,295–298,322–326` traitement similaire, stabilité représentée par success=3 ; correction explicite et soins reset. Brack et Samoth absorbent temporaires puis PV (`index.html:482`, `companion.js:314–327`), ne pas déduire qu'ils portent le même modèle de mort que Kobe/Foof.

[V] Encounter `app.js:263,872–890` : distinction à 0 PV inconscient et mort, tournabilité selon kind/dead/lifeStatus (un ennemi ou invocation à 0 ne prend pas tour, joueur peut garder tour de sauvegarde) ; menu santé offre statut vital. Certaines capacités donnent un retour spécifique à 1 PV ; ne jamais déduire ressuscitation d'un soin standard.

[C] Schéma état interne proposé (non wire) : `{max,current,temp,tempSource,lifeStatus,death:{success,failure,stable,dead}}`. Tous les PV entiers bornés, pas de négatifs, pas d'overflow, journal du brut, de l'effectif et des temp absorbés. Soin effectif = min(montant, max-current), zéro appliqué si pleine vie. État Mort exige action spécifique de résurrection autorisée, hors soin simple. Stabilisation à 0 n'est pas guérison, ni mort ; invalider stabilité si dégâts ultérieurs. Lors d'un test de concentration utiliser dégâts réellement subis y compris temp, pas uniquement PV réels perdus. Réaction/effets impossibles si incapacité ; rétroaction cohérente au retour à >0.

[A] Standardiser la représentation du statut vital (booléen stable vs compteur, suivi local ou autorité MJ), les corrections manuelles et la gestion du soin quickbar sur mort. Clarifier ce qui est un dégât « effectif » (calcul après défenses, PV+temp réellement perdus, ou dégâts annoncés) : les chemins Guided/Libre diffèrent, et le dépassement 0 PV doit rester identifiable.

## 7. Concentration, conditions, réactions, durée

[V] Kobe `src/kobe/combat.js:24–29,77–96,112–118` et `spells.js:154–174,364–370` : une instance nom+ID, nettoyage des effets liés et pending, DD max(10,floor(damage/2)), rupture à zéro/incapacité, durée par secondes ou fin/début de tour. Remplacement explicite dans parcours ciblé avancé, mode `table:true` dispense du booléen de confirmation ; il faut documenter cette différence. Foof `dist/moteur.js:26–34,106–107,115–127,310–314,328–340` : instance UUID et checks liés, CON +1 personnel, remplace si confirmé, si plus aucune cible active termine concentration.

[V] Famille classique `rpg-concentration.js:12–35` : requête liée à requestId, damageEventId, spell, concentrationInstance; DD calculé, rejoue réponse/ACK; incapacitation entraîne rupture et annule demandes ; ancienne instance ne peut casser nouvelle ; intègre aura/bonus/malus/dés. Samoth `companion.js:278,327` : perte/suppression concentration termine dragon/objets, réajuste phase; déclenche JdS local après dégâts. Les variantes des fichiers existent : ne pas considérer tous les copies comme identiques.

[V] `Encounter/rpg-condition-rolls.js:3–25` normalise noms et applique mécaniques : fatigue≥1 désavantage test, ≥2 vitesse moitié, ≥3 désavantage attaques et JdS, ≥5 vitesse0 ; Auto-échec FOR/DEX pour étourdi/paralysé/inconscient/pétrifié; effets de proximité (à terre, critique paralysé/inconscient à 1,5 m), source peur visible ; Bénédiction +d4 attaque/JdS/concentration, perturbations synaptiques -d6, aura de protection bonus JdS ; Nans peut supprimer certains effets par rage. Kobe `conditions.js:1–18` identifiants anglais, alias FR, états incapacitants ; Foof `moteur.js:9,25,298` chaînes FR et épuisement lv6 mort. Divergence de représentation : noms, alias, durée, source. Ne pas comparer uniquement labels.

[V] En Guidé `Encounter/rpg-reaction-authority.js:5–23` : fenêtre (reactionId,parentActionId,combatId), liste éligibles, options/decline/claim, validation MJ si besoin, grant unique, resolve/closed, état persisté et replay. La fenêtre orchestre mais le Companion porte les règles/coûts. En Table Libre, les réactions restent manuelles. Les capacités natives par personnage diffèrent (Contresort Samoth/Foof ; opportunité Igor ; Brack Riposte).

[C] Pour chaque effet utiliser `{effectId, sourceId, sourceActorId, targetIds, concentrationInstance, durationKind, remaining, triggerPhase}` conceptuel. Empêcher double déclenchement ; résoudre expiration à la frontière exacte (début source / fin cible / temps narratif) ; ne jamais supprimer par libellé seul. Chaque dégât distinct entraîne un contrôle indépendant si concentration active ; contrôler l'instance au moment de la résolution. Afficher la raison d'un blocage et proposer correction MJ explicite, pas de simulation arbitraire de conditions inconnues.

[A] Clarifier la confirmation de remplacement de concentration en Table Libre (Kobe direct vs Foof confirmation), le référentiel d'alias et la règle d'épuisement de campagne, notamment si l'édition change.

## 8. Ressources et état collectif

[V] La projection V5 est réduite (Cf §1). Exceptions explicites :
- `RPG-Connect/rpg-table-policy.js:10–18` Bénédiction publiée par Zéphyr concentration vraie, id/room, 1–10 tours, 1–5 targets distinctes ; `Zephyr/index.html:375–385,573–575` sélection de bénéficiaires, instance/room.
- `rpg-table-policy.js:19–27` Inspirations de Kobe (expiry réelle jusqu'à 610000 ms, seuls `rufus,kentaro,wonq` autorisés), bénéficiaire `usedInspiration` id. Kobe `combat.js:55–65` consomme 1 inspiration en bonus, un d10 non cumulable, 10 min. Wonq `rpg-connect.js:52–61` publie marqueur utilisé. Ce n'est pas généralisé aux autres Companions.

[C] Toutes ressources entières (sauf cas de charge explicitement non entière ou variante native documentée), min0/max configuré, origine règle/objet, recharge par déclencheur et coût transactionnel. Disponibilité calculée, pas de coût prélevé au visuel. Pas de transfert automatique du dé d'inspiration à un nouveau personnage sans modifier des deux côtés la whitelist et tests. Limiter info publique à celle consentie/négociée.

## 9. Repos, reset et exceptions propres aux personnages

| Profil | Vérifié code et paramètres | Source |
|---|---|---|
| Kobe | 83 PV, CA15 ; inspiration 5 d10, cry4, majesty1, charges Khar-Vek6 ; slots [0,4,3,3,3,2]; repos court 1h, HD d8+3 et Chant si éligible; long 8h, PV pleins/temp0, jusqu'à +5 HD sur10, cri/majesté/slots restaurés. Tous repos rechargent Inspiration, Khar-Vek et représentation. « Repos = aube » explicite. Khar-Vek pulse 3d8 +5/1 charge, rally 2d8+5 jusqu'à 3/3 charges, survivors 1d10+5/1 charge en manteau. | `model.js:5–14`, `combat.js:101`, `kharvek.js:4–7,20–52` sous `src/kobe/` |
| Samoth | 78 PV, 11 SP, 11 HD, propres métamagies/dragon/objets, cureFree 1, wings4, flame1, vial1, staff10. Repos court ne restaure ni slots ni SP, HD manuels; long +5 HD, PV78, slots/MAX, SP11, dons/usages et état combat à zéro ; bâton récupéré séparément à l'aube. | `companion.js:43,136–138,299–312` |
| Brackmard | 3 attaques par action, d10 supériorité (5), Fougue/Second Souffle, critique/cogneur lourd/manœuvres, Riposte ; court recharge sup/surge/second, garde temp, reset combat ; long recharge indom/breath, PV max, temp0, +5HD sur11. | `index.html:493–524,530–533` |
| Igor | 76 PV, 2 attaques/action, +8 arme, FOR+5, 5d8 sup, 4 javelines, écu incompatible deux mains, étendard courage/ward. Court HD d10+3 (si choisis), recharge sup/Fougue/Second/étendard, long mêmes +4HD sur8, temp0. | `igor.js:1–47,55–86,206–291,522–552`; `igor-data.js:1–12,42–50` |
| Foof | 42 PV/8 HD, préparation 13 sorts max via commande, Restauration arcanique 4 niveaux cumulés une fois après court ; long 4 HD max, prépare/focus/locks gérés séparément ; Regard/Instinct cibles verrouillées jusqu'au long. DD16, attaque+8, règles absorption/bouclier/concentration. | `dist/moteur.js:11–16,111–193,209–240,354–370`, `dist/catalogue.js` |
| Kentaro | Spectre et sorts d'anneau, armure/voile, phase invocation dédiée ; profils et règles d'objet ne sont pas des sorts génériques. | `kentaro-combat.js:40`, `index.html:557–619`, `rpg-turn-start.js:14–16` |
| Rufus | Ressources psioniques/rest distincts, munitions ordinaires/spéciales ; court ne restaure pas dé psi/Reconstitution mais termine concentration ; long restaure pouvoirs propres. | `companion-v3.js:634–642`, `rufus-ammo.js:1–40` (module de parsing des formules réutilisable) |
| Nans | 2 attaques, frénésie/rage, reset reckless par tour, états Volto, JdS Tentation selon cor éveillé/non, + ressources propres. Court reset Volto et DD Relentless à10. | `index.html:285–288,350–357` |
| Zéphyr | Actions/aura, Bénédiction commune, soins/Ancre/Marque d'Asmodeus, arme spirituelle et capacités d'objet. | `index.html:375–433,573–582`, `Encounter/rpg-health-authority.js:35–50,74–79` |
| Wonq | PV max59, CA13, concentration locale, économie synchronisée avec inversion ; inspiration réseau admise. | `rpg-connect.js:52–83` |
| Silas / Tuskhan / Pik | Profils distincts anciens (Silas homoncule, Tuskhan dés de vie doublés au moteur, Pik UI et outils médico/sociaux) ; aucune assimilation automatique au modèle de gameplay actuel. | `Silas/index.html:118,140`; `Tuskhan/index.html:59`; `Pik/action-availability.js`, `medical-fx.js`, `social.js` |

[D] Repos court : Kobe réinitialise certaines ressources/recharge Khar-Vek, Samoth ne fait que confirmer repos (HD distincts), Rufus coupe concentration, Brack réinitialise combat et temp conservés, Igor HD intégrés. Les durées et recharges d'objets ne sont pas interchangeables. « Nouveau combat » réinitialise les marqueurs de tour, **pas** les ressources à recharge repos. Réinitialisation totale de sauvegarde exige confirmation distincte.

[C] Documenter sans modifier les recharges natives (A4) via une table par capacité `short-rest,long-rest,dawn,turn-start,manual,once-per-target`. Vérifier cumul de recharges, ressources épuisées, max PV modifié, effets/opérations en attente, et nature des HD. En Guidé, repos avec PV autoritatifs doit être négocié avant mutation. Tous repos sont des transactions explicites ; ne pas présumer que « reset combat » est une règle D&D.

[A] « Repos = aube » Khar-Vek est codé, à confirmer comme exception locale uniquement. Repos court Rufus terminant automatiquement concentration et Samoth max PV fixé à78 lors du repos long : préciser s'il s'agit de choix validés ou limites. Ne pas modifier sans fiche/règle validée.

## 10. Arrêt des actions et corrections

[C] Correction personnelle distincte d'un événement de dégâts : permet édition PV maximaux/actuels/temp/CA/ressources/états avec affichage origine et motif, sans déclencher d'effet indu sauf condition intrinsèque (0 PV/capacité). Le protocole d'annulation doit inverser uniquement l'action corrigée et ses effets corrélés, sans annuler les autres joueurs. Kobe `src/kobe/engine.js:80–107,116–120` annule snapshot local et efface undo aux transitions de tour partagé. Legacy `rpg-multi-target.js:74–76` historie action réseau et demande undo ciblée ; `rpg-effective-damage.js:36` marque annulée. Les références ne doivent pas fournir un undo global qui restaure des PV adverses en Table Libre.

## 11. Recette obligatoire de mécanique pour un nouveau Companion

Tous les tests ci-dessous sont **cibles** ; exécuter sur nouvelle version, avec seed ou dés physiques contrôlés si possible. Voir [QA_CHECKLIST.md](QA_CHECKLIST.md) pour protocole complet.

| ID | Préconditions / stimulus | Critère |
|---|---|---|
| G01 | action+bonus+réaction disponibles ; dépenser action deux fois | 1ère réussie, 2e bloquée hors extra-attaque ; compteur inchangé au rejet |
| G02 | Brack 3 frappes, Igor 2 ; Fougue puis épuiser | Frappes restantes exactes, 1 seule Fougue, aucune dépense bonus erronée |
| G03 | slot1=1, lancer puis erreur de validation ; lancer valide | Rejet aucun coût, succès 1 slot, état cohérent après reload |
| G04 | attaque +8 ; d20s 3/17, adv/dis ; nat1/20 ; critique 1d8+5 | totaux 25/11 ; nat1=raté ; nat20=critique 2d8+5 |
| G05 | DD16, total 15 puis 16 ; zone 11 dégâts, 2 échecs + 1 réussite demi | 2×11+5=27 brut cumulé ; aucun effet d'échec sur réussite ; 1 seul slot |
| G06 | 11 feu + 8 froid ; résistance feu ; 4 PV temp | effectif après défense=13, temp0, PV diminués de9 (si assez) |
| G07 | HP 10/temp5, 6 dégâts reçus sous concentration | temp0, PV9, DD10 ; contrôle même si tout absorbé, nouveau résultat perdu nettoie effet |
| G08 | déjà concentration A, lancer B puis résolution périmée de A | remplacement explicitement validé ; A disparu, B ne se termine pas à cause de A |
| G09 | 0 PV : d20 20 ; puis 3 succès, 3 échecs, 1 nat | 1 PV/état reset ; stable ; mort ; 2 échecs sur nat1 ; soin normal ne ressuscite pas |
| G10 | même début de tour canonique envoyé 2 fois puis revision suivante | une seule réinitialisation par revision ; réaction conservée après fin, restaurée au début |
| G11 | fin du tour partagée, déconnecter/reconnecter, nouveau local | conserver coûts, aucun double tour/dégât, stale signalé, local possible explicitement |
| G12 | Table Libre : attaque, soin allié, jet social puis initiative | aucune mutation automatique des autres, aucune transmission des dés privés ; initiative seule si demandée et reprise idempotente |
| G13 | Guidé : même actionId rejoué sur save multi et soin | une mutation par cible, même résultat, correction crédit dégâts une fois, refus restaure coût valable |
| G14 | court/long/nouveau combat, propre profil | ressources exactes selon matrice ; aucun effet/recharge d'un autre personnage |
| G15 | réaction hors tour, déclencheur inexistant puis valide | refus propre puis une consommation ; rejouer grant sans coût double |
| G16 | groupe 2 mêmes noms, l'une supprimée et reconnexion | IDs distincts, sélection purgée, pas de collision / aucune cible fantôme |

## 12. Validation documentaire réalisée

- Kobe : exécuté `node --test tests/combat.test.js tests/spells.test.js tests/turn-progression.test.js tests/core.test.js` dans le snapshot local : **87 PASS, 0 FAIL**.
- Foof : exécuté `node --test tests/moteur.test.js` : **20 PASS, 0 FAIL** (inclut PV temp/concentration, prudence sur le sens des modes de dés).
- Encounter : exécuté `node --test rpg-health-authority.test.js rpg-effective-damage.test.js rpg-reaction-authority.test.js rpg-brack-authority.test.js rpg-turn-start.test.js` : **83 PASS, 0 FAIL** après récupération de la fixture `audit/hybrid-test-dom.js` (première exécution incomplète).
- Autres profils [NON TESTÉ en dynamique] : analyse statique des chemins listés, pas une certification exhaustive du comportement ou du respect des règles de toutes les fiches ; fichiers d'art/tiers non analysés. Aucune modification du code applicatif. [NON TESTÉ] Appareils physiques et session distante réelle pour cette analyse de mécanique.

## 13. Décisions et maintenance

Les règles de campagne doivent être validées par Bryan, pas déduites d'un bouton ni d'une limitation du code. A2 et A4 sont validés dans [ECOSYSTEM](ECOSYSTEM.md). Les autres points ouverts (§3,4,6,7,9) restent des questions de mise en œuvre ; aucune modification des variantes existantes ne doit être déduite des cibles. En cas d'évolution, mettre à jour ce document et les contrats/protocoles et scénarios concernés dans la même PR ; citer commit, fichier, fonction, test exécuté et règle justificative, marquer ce qui demeure non testé. Les invariants d'autorité, d'idempotence et de non-régression priment sur la facilité de copier un personnage de référence.

---

## Amendement normatif V1.1 — MRC-01 et MRC-02

**MRC-01 — contrôle manuel universel.** Inventorier pour chaque profil toutes les ressources réellement présentes dans la fiche et le moteur : PV actuels/max et temporaires, CA (base/bonus temporaires), dés de vie, slots par niveau et pool distinct, inspiration, charges d'objets, usages de classe/race/dons, points de magie/ki et autres réserves spécifiques, munitions/consommables, états/durées, concentration, actions/bonus/réactions et compteurs spécifiques (frappes, mouvement, etc.). Inclure les futures ressources sans exception arbitraire. Documenter ID stable, unité, valeur courante/max si applicable, limites, coûts, récupération, autorité et portée de partage. Permettre addition/retrait et saisie directe, modification du plafond/configuration en édition avancée ; ajout/retrait des ressources personnalisables. Les états booléens ou qualitatifs ont une commande adaptée (activer/désactiver, sélectionner, ajouter/retirer). Pour les valeurs dérivées, permettre de corriger les entrées ou une surcharge explicite traçable, sans incohérence avec le calcul. Ne pas imposer de compteur fictif à une ressource illimitée.

Respecter bornes et unités du profil (entier 0..max pour les pools usuels, exceptions documentées). Une réduction du maximum sous le courant exige traitement explicite et cohérent (prévisualiser et confirmer l'ajustement), aucune troncature silencieuse. Les corrections doivent être indépendantes des lancers, dés, ciblage, dépenses, repos et transitions de tour ; gérer seulement les conséquences intrinsèques de règle (ex. état à 0 PV, fin de concentration). Une correction de réaction n'est pas un début de tour. Permettre correction inverse/undo ciblé sans écraser un changement ultérieur. Les règles maison, variantes, coûts, délais de débit et recharges natifs restent inchangés (A4).

**MRC-02 — grimoire dynamique.** Pour tous les profils lanceurs, autoriser ajout, modification et retrait de sorts connus/inscrits, changement de préparation lorsque applicable, et réglage des emplacements disponibles et maximums pour chaque niveau et pool (y compris pacte, slots spéciaux, usages gratuits et charges liés aux objets si présents). Distinguer sort connu, préparation, favori, disponibilité, coût et pool ; les cantrips ne consomment pas de slot. Respecter les règles de classe, les restrictions de préparation et les variantes validées ; une dérogation MJ explicite ne change pas la règle automatique. L'édition d'un sort ou d'un slot ne lance pas le sort et ne déclenche aucun coût ni FX de résolution. Conserver données, ID, liens et icônes existants ; les sorts ajoutés doivent posséder les données structurées nécessaires (nom, niveau, type/coût, source, préconditions, jet/DD, cibles, effets/durée selon le cas). Si mécanique incomplète, afficher clairement résolution manuelle, jamais automatisation inventée. Retrait d'un sort actif ou changement d'un pool utilisé en transaction exige contrôle explicite du conflit ; ne pas effacer l'historique ni annuler silencieusement une concentration en cours. Les modifications survivent au reload et à la reconnexion (MRC-04). Profils non lanceurs : N/A grimoire justifié, mais ressources universelles obligatoires.

Voir [UI_STANDARDS](UI_STANDARDS.md) MRC-03, [PROTOCOL](PROTOCOL.md) MRC-04 et [QA_CHECKLIST](QA_CHECKLIST.md) MRC-05.

## Amendement V1.2 — Spell Resolution & Combat Flow

Appliquer SR-01 à SR-04 et SR-06. Les verdicts et défenses des cibles relèvent d’Encounter. Préserver les règles de déclaration, les coûts natifs et les variantes validées. Voir le [standard V1.2](SPELL_RESOLUTION_V1.2.md).
