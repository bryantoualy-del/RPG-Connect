# RPG Connect — Ecosystem Standards v1.0.1

**Amendement normatif V1.1 — Manual Resource Control (20/12/2026) :** voir la section finale de ce document. La baseline V1.0.1 ci-dessous reste historique ; les exigences MRC approuvées complètent les décisions A1–A6.

**Date de l’audit :** 18 décembre 2026 · **Révision documentaire :** 18 décembre 2026 (v1.0.1, arbitrages de Bryan)  
**Statut :** référentiel d'audit statique, base de convergence ; aucune modification d'application.  
**Responsabilité :** Orchestrator + Software Architect.  
**Documents liés :** [PROTOCOL](PROTOCOL.md) · [GAME_STANDARDS](GAME_STANDARDS.md) · [UI_STANDARDS](UI_STANDARDS.md) · [QA_CHECKLIST](QA_CHECKLIST.md).

## 1. Mode d'emploi pour les agents

- **OBS** = comportement/code effectivement présent au commit audité ; ne vaut pas preuve en production.
- **VAR** = variante, exception ou dérive vérifiée.
- **CIBLE** = recommandation à mettre en œuvre dans une mission distincte ; pas une description du contrat actuellement déployé.
- **DÉCISION VALIDÉE** = arbitrage explicite de Bryan applicable à la cible ; ne constitue pas une preuve d’implémentation.
- **ARBITRAGE OUVERT** = décision fonctionnelle/technique encore à obtenir. Privilégier les décisions validées ci-dessous si une ancienne proposition CIBLE diverge.
- Un nouveau développement lit d'abord les documents, puis vérifie HEAD des dépôts concernés et les fichiers cités. Si le code a changé, consigner le diff et faire évoluer le référentiel dans la même PR que la future évolution.
- Ne pas prendre le design premium comme preuve de complétude réseau, ni le numéro d'une query string CSS/JS comme numéro du protocole.

## 2. Baseline GitHub reproductible

Propriétaire unique : `bryantoualy-del`. Les liens ci-dessous épinglent la branche par commit ; les chemins cités ensuite désignent ces versions, non des README historiques.

| Dépôt | Commit HEAD de main | Fonction |
|---|---|---|
| RPG-Connect | [`515409b0c492`](https://github.com/bryantoualy-del/RPG-Connect/tree/515409b0c492b6539ea6cec35d857d1228fab81c) | Bus réseau, politique et assets communs |
| Encounter | [`bbbcbcca116a`](https://github.com/bryantoualy-del/Encounter/tree/bbbcbcca116ab5b166b41d45c3697edf920d65e6) | Console MJ |
| Kobe | [`dafe92bf4826`](https://github.com/bryantoualy-del/Kobe/tree/dafe92bf4826dbd28b9d20ebb153ee2a4eddb5b2) | Companion lanceur, architecture modulaire |
| Samoth | [`3aa419112ac0`](https://github.com/bryantoualy-del/Samoth/tree/3aa419112ac0eace0f73a8e750f9d73939c3d579) | Companion lanceur, architecture bridge |
| Brackmard | [`6fdb94104486`](https://github.com/bryantoualy-del/Brackmard/tree/6fdb94104486536bfb01fa95fcc7feb801cf3868) | Companion martial, architecture bridge |
| Kentaro | [`869dd850618f`](https://github.com/bryantoualy-del/Kentaro/tree/869dd850618ff574de6df0c8feadbf152fd8368e) | Companion warlock / plugin Obsidian |
| Zephyr | [`59f89b451d8d`](https://github.com/bryantoualy-del/Zephyr/tree/59f89b451d8db85677979098ad4ebb8bee9ddd85) | Companion, aura/Bénédiction |
| Rufus | [`0f2ccd163c25`](https://github.com/bryantoualy-del/Rufus/tree/0f2ccd163c25121bd014f1bd40c49f0ce8168adb) | Companion martial, munitions |
| Nans | [`968dc616660e`](https://github.com/bryantoualy-del/Nans/tree/968dc616660e2383e4257c1c471acb968c7a1f35) | Companion, capacités feu/cor |
| Igor | [`76441816b7e9`](https://github.com/bryantoualy-del/Igor/tree/76441816b7e9eb8d875b429d54e4f9b161da27e0) | Companion martial, intégration non enregistrée |
| Foof | [`2745a7724f34`](https://github.com/bryantoualy-del/Foof/tree/2745a7724f34f556ca17f461c40afe951d13a105) | Companion lanceur, build dist |
| Wonq | [`52f22fb0629e`](https://github.com/bryantoualy-del/Wonq/tree/52f22fb0629e343f03a352720ae5721c5ae0abaf) | Companion, contes et transport V5 |
| Silas | [`f33fd9fd08db`](https://github.com/bryantoualy-del/Silas/tree/f33fd9fd08db4ccb74eb3c692df308064d313aa3) | Companion historique autonome |
| Tuskhan | [`80994c159527`](https://github.com/bryantoualy-del/Tuskhan/tree/80994c15952717562b65aea205f6d29c0ea605ee) | Companion historique autonome |
| Pik | [`4fd9a6cd53d1`](https://github.com/bryantoualy-del/Pik/tree/4fd9a6cd53d1efc39d4c4a550170aad85c3a9397) | Companion historique autonome |
| Pilot20 | [`9f650529f4a8`](https://github.com/bryantoualy-del/Pilot20/tree/9f650529f4a8f219072ad263e15f5b0ccff92256) | Projet adjacent : moteur générique/forge |
| Pages-Tests | [`022f1aa4c7e7`](https://github.com/bryantoualy-del/Pages-Tests/tree/022f1aa4c7e7908d481f41ada1bf97148a4c0741) | Hors périmètre : test GitHub Pages |

**Périmètre et méthode :** inventaire des arbres des 17 dépôts accessibles ; inspection des entrées HTML, JS de règles, styles et code de transport des 13 Companions, de la console et du bus. Pilot20 : lecture ciblée de frontière d'intégration, non audit de tout le catalogue. Pages-Tests écarté. 824 fichiers sources, tests et configuration rapatriés et vérifiés à l'identique par SHA Git (0 écart, compléments QA inclus). Les 17 HEAD main ont été revérifiés après récupération : aucun changement de baseline. Les anciennes archives d'audit, images, données volumineuses et bibliothèques tierces embarquées ne sont pas un périmètre d'analyse exhaustif ; les tests matériels/iOS et le service distant ne sont pas attestés par une lecture du code. Voir QA pour le statut des tests.

## 3. Architecture existante

```mermaid
flowchart LR
  P[Companion : moteur local + état + UI] <-->|WebSocket JSON v1| B[RPG-Connect : rooms + routeur + politique]
  M[Encounter : console MJ + combat + état] <-->|WebSocket JSON v1| B
  P --- L[Stockage privé du navigateur]
  M --- S[IndexedDB / sauvegarde JSON et état navigateur]
  P -.-> A[Assets locaux / icônes partagées]
  M -.-> A
```

**OBS Bus :** [rpg-connect-server.js](https://github.com/bryantoualy-del/RPG-Connect/blob/515409b0c492b6539ea6cec35d857d1228fab81c/rpg-connect-server.js), [rpg-table-policy.js](https://github.com/bryantoualy-del/RPG-Connect/blob/515409b0c492b6539ea6cec35d857d1228fab81c/rpg-table-policy.js), `package.json` : Node >=20, ESM, module `ws ^8.18.3`, HTTP GET /health + WebSocket, variables `PORT`, `RPG_CONNECT_GM_KEY`, `RPG_CONNECT_ORIGINS`, `RPG_CONNECT_ADDITIONAL_ORIGINS`. Salles, joueurs, appareils connectés, invitations, états, watermarks et queues sont des Map/Set en mémoire. Ce n'est pas un moteur de jeu ni une DB de campagne ; redémarrage du processus ≠ reconnexion à une salle conservée. Le bus contient aussi des fichiers JS de politique, icônes et composants partagés ; ils ne sont pas pour autant chargés à distance par tous les clients.

**OBS Encounter :** [index.html](https://github.com/bryantoualy-del/Encounter/blob/bbbcbcca116ab5b166b41d45c3697edf920d65e6/index.html) charge HTML/CSS/JS classiques et globals, sans framework. `app.js` : modèles/participants, combat, rendu et sauvegarde ; `rpg-connect-mj.js` : intégration réseau, liaison IDs, projections et arbitrage ; `rpg-*-authority.js` : secours guidé spécialisé (PV, réactions, Brack, Samoth, Zéphyr, Nans, Rufus, Kentaro, sauvegardes, invocations). `encounter-v13-*.js` : contrôles et restitution ; `mj-decisions.js`, `mj-journal.js`, `mj-collective.js` : décisions, journal et activité. `encounter-indexeddb.js` (DB `encounter-v15`, stores `state` et `backups`, file d'écriture sérialisée) et `encounter-bootstrap.js` : chemin de sauvegarde asynchrone/récupération. `service-worker.js` : cache offline. Test Node et devDependencies Playwright/jsdom/three.

**VAR majeur :** `Encounter/rpg-connect-server.js` est une ancienne implémentation `hybrid-2026-10-11-lot2` et ne supporte que 6 personnages, sans `table-free-v5`. Ne PAS l'utiliser comme source canonique de transport, malgré le script `npm start` du dépôt Encounter ; le serveur du dépôt RPG-Connect annonce `collective-2026-12-08-wonq`. Un test contre le serveur embarqué seul ne valide pas Table Libre. La version réellement servie doit être vérifiée via /health avant une séance.

### Familles de Companion et meilleures références par composant

| Famille | Entrée et architecture | Exemples de référence ou limites |
|---|---|---|
| Brackmard | `index.html` + logique inline + `companion-v3.js` + `companion-api.js` / `rpg-connect-client.js` | Référence martial et adaptateur bridge ; modules ciblage, dés, tour et résolution. Ne pas importer ses capacités propres dans d'autres PJ. |
| Samoth | `index.html`, `companion.js`, `samoth-grimoire-v2.js`, `rpg-samoth-automatismes.js` | Archétype lanceur pour moteur bridge, grimoire et attaques multi-cibles; automatismes/feats spécifiques. |
| Kentaro | `index.html`, `kentaro-session.js`, `kentaro-combat.js`, `main.js`/manifest Obsidian | Séparation combat/FX/session, sauvegarde/export; `rpg-player-saves.js` et `companion-api.js` adaptés à inspiration. |
| Zephyr | `index.html`, `zephyr-combat.js`, `spiritual-weapon.js` | Publication Bénédiction et concentration; arme spirituelle, aura propres. |
| Rufus | `index.html`, `companion-v3.js`, `rpg-rufus-combat.js`, `rufus-ammo.js` | Gestion munitions/armes propre et inspiration reçue; ne pas généraliser à tous. |
| Nans | `index.html`, `companion-v3.js`, `rpg-nans.js`, `rpg-horn-effects.js` | Géant du feu, cor, effets et protection Volto. |
| Igor | `index.html`, `igor-data.js`, `igor-ui.js`, `igor.js` + bridge cloné de Brack | Adaptateur présent mais ID absent des listes Encounter ET bus : rejet reproduit sur bus local épinglé (invitation Igor → « Personnage inconnu », invitation Brackmard acceptée). |
| Kobe | `index.html` -> `src/ui/app.js` ES modules; `src/kobe/{model,engine,storage,combat,spells,connect}.js` ; `src/companion/` | Meilleure référence de séparation données/reducer/UI/transport et persistance transactionnelle. Client volontairement Table Libre seulement. |
| Foof | `index.html` redirige vers `dist/index.html`; `dist/{app,moteur,catalogue,connect}.js` | Architecture modulaire ; curseur de session persistant, destination Table Libre uniquement. |
| Wonq | `index.html` + modules `session-journal.js`, `rpg-connect.js`, `tale-registry.js` | Client V5 dédié ; registre de reçus persistants et retransmission d'identique événement. Pas de client guidé. |
| Tuskhan | `index.html` monolithique | Pas de WebSocket repéré ; usage autonome, non benchmark réseau. |
| Silas | `index.html`, `silas-inventory.js`, `signature-icon.js` | Pas de WebSocket repéré ; inventaire dédié. |
| Pik | `index.html`, `social.js`, `dice-engine.js`, `action-availability.js`, `medical-fx.js` | Pas de WebSocket repéré ; composants autonomes, moteur dés distinct. |
| Pilot20 (adjacent) | `src/connect.js`, `src/engine.js`, `src/forge/encounter-host.js` | Frontière d'intention et moteur générique; `connectionReadiness` utilise une ancienne liste d'IDs, aucun WebSocket dans connect.js. Forge exige `forge-runtime-v1` absent du bus. Ne pas déclarer intégration active. |

### Dépendances et stockage

- **Bridge (sept repos)** : le moteur historique expose `window.__CompanionBridge` ; `companion-api.js` encapsule lecture/damage/heal/setHP/turn/ressources, abonnement/synchronisation. `RPGResolution` + `RPGTable` fixent mode/filtrage ; les modules `rpg-health`, `rpg-multi-target`, `rpg-reactions`, `rpg-concentration`, `rpg-player-saves`, `rpg-undo` s'intercalent. Ne pas rompre l'ordre des scripts du HTML : l'API jette une exception si le bridge n'existe pas.
- **Kobe** : `createStore({storage,locks,time})` utilise localStorage `kobe-companion:v1`, backup `:backup`, Web Locks exclusifs ; `dispatch(command)` lit l'état courant, applique transition, persiste avant publication. Sans Web Locks : lecture seule ; import avec prévisualisation, validation et fusion des reçus. Référence d'intégrité et d'isolation, pas drop-in compatible bridge.
- **Foof** : module `moteur.js` et store distinct ; `connect.js` sépare projection et état local, sauvegarde invitation et curseur de session. **Wonq** : logique historique plus client V5 dédié ; reçu stable en histoire locale. `session-journal.js`, `social-journal.js` gèrent l'UI/journal. Les types de données de ces clients diffèrent, même quand les messages réseau sont compatibles.
- **Tablettes** : majorité des Companions sont du web statique, assets raster, CSS et scripts copiés dans chaque dépôt ; modules de dés communs et effets WebGL/Canvas/CSS selon le profil. Certaines versions ont un cache offline (`Kobe/sw.js`, `Foof/dist/service-worker.js`, Encounter). Ne jamais présumer qu'un script référencé dans un dépôt est effectivement mutualisé par CDN.

## 4. Cartographie des flux et autorités

| Donnée | Table Libre V5 (OBS) | Guidé (OBS, modèle historique) |
|---|---|---|
| PV / PV temp / CA / états du PJ / disponibilité action, bonus, réaction | Companion local fait foi ; bus whitelist de projection ; Encounter affiche et lie à son participant. Les commandes MJ de correction PV/états sont bloquées. | Selon mécanique, état Companion + autorité Encounter pour transactions de combat, contraintes et corrections explicites. |
| Inventaire, ressources, sorts préparés, journal privé, jets hors initiative | Locaux ; filtrés par bus (sauf déclaration d'effet partagé autorisée). | L'état complet peut être publié et les ressources/objets corrigés par commandes. |
| Initiative | Joueur soumet résultat, MJ valide et choisit ordre. | Même direction, avec autorisations/transactions supplémentaires. |
| Turn markers (combatId, participantId, revision) | Encounter contrôle le tour ; le Companion démarre son tour une fois sur nouveau marqueur non `markerOnly`. Fin de tour signale au MJ et n'avance pas sa console. | Encounter peut accorder, clore et rejeter ; transactions en cours peuvent empêcher l'avancement. |
| Cibles / ennemis / santé ennemie | Encounter fournit IDs et états publics ; PV/CA ennemis masqués sauf disclosure explicite (sur le fil). Sélection et résolution locales. | MJ reçoit intentions, verrouille cible/attackId, décide et applique dégâts effectifs. |
| Concentration et support | booléen dans état tactique ; exception Bénédiction Zéphyr, Inspiration Kobe vers Rufus/Kentaro/Wonq ; données minimales. | concentrationInstance et transactions de demande/résultat/ack ; règles d'autorité propres. |
| Journal partagé | Pas d'activity-publish / activity-sync contient [] en Table Libre ; journal privé distinct. | Publication explicite du MJ, ordonnée par bus ; réception/accusé distincts. |
| Reconnexion | Bus garde salles et états en RAM ; le client republie la projection, MJ émet snapshot révisionné. La perte du MJ vide les commandes Table mais garde les événements joueurs non acquittés. | Bus retient événements et commandes en attente ; rejeu à la connexion avec déduplication et contexte. |

Voir les détails JSON et limites de livraison dans [PROTOCOL](PROTOCOL.md). Aucun flux direct Companion↔Companion n'est nécessaire : les états publics passent via bus puis projection Encounter.

## 5. Mutualisation et dérives mesurées

Comparaison **exacte des SHA Git de blobs** entre Brackmard, Samoth, Igor, Kentaro, Zephyr, Nans, Rufus ; 7 exemplaires par fichier ci-dessous. Même SHA = même contenu à cette baseline, pas package partagé.

| Fichier | Nombre de variantes | Décision cible |
|---|---:|---|
| `dice-engine.js` | 1 | Candidat immédiat au noyau visuel dés. Kobe/Foof ont une variante distincte (18 883 vs 18 933 octets). |
| `rpg-multi-target.js`, `rpg-multi-target-ui.js` | 1 chacun | Candidat ciblage partagé dans famille bridge. |
| `rpg-table-session.js`, `rpg-turn-start.js`, `rpg-corrections.js` | 1 chacun | Candidat règles de transition/compatibilité ; tests sur chaque adapter avant extraction. |
| `rpg-connect-client.js` | 6 | Ne pas choisir le plus récent par date; isoler handshake/projection/reconnexion puis préserver extensions. |
| `companion-api.js` | 6 | Interfaces communes, mais contraintes/support spécifiques ; adapter par personnage. |
| `companion-turnbar.js` | 5 | Relever exceptions d'action et variantes de tour avant mise en commun. |
| `rpg-health.js` | 4 | Délimiter effets/règles et UI du moteur partagé. |
| `social-dice.js` | 7 | Diff exact requis ; distinguer code cosmétique et fonctionnalité, aligner le résultat. |

Cette dérive explique pourquoi copier un Companion entier n'établit pas à lui seul un standard. Les 3 architectures dédiées Table Libre (Kobe/Foof/Wonq) ne consomment pas directement `CompanionAPI`, ont contrats de rejeu distincts et ne peuvent être substituées à un client guidé par simple changement de nom.

### Architecture cible — trajectoire validée, modules non implémentés

```text
@rpg/protocol   : types JSON + policy V5 + fixtures + tests de round-trip
@rpg/core       : moteur de dés, transitions et règles génériques, stockage versionné
@rpg/transport  : WebSocket, invitation, idempotence, projection, session cursor
@rpg/ui         : turnbar, ciblage, dés, carte résultat, feedback, tokens sémantiques
character/*     : fiche, capacités, règles spéciales, palette, assets, FX
Encounter       : adaptation MJ, participants, tour, autorité guidée maintenue pour les profils existants
RPG-Connect     : routage/politique, pas logique D&D
```

CIBLE : privilégier modules vanilla JS ES testables sans DOM, façades pour anciennes pages globales, packages/version immuables vendorizés ou distribués par build avec version inscrite au manifeste. Interdire des liens runtime non versionnés vers `main` ; prévoir fonctionnement offline. API cible à concevoir après tests de contrat : moteur pur `transition(state, command) -> result`, adapter `projectPublicState(state)`, transport `connect(invitation)`, `sendEvent(event)`, `subscribe(handler)`, `disconnect()`. Les deux derniers noms sont illustratifs pour la cible, pas la signature uniforme actuelle. Chaque profil déclare son ID, version de règles, mode(s) supportés, fonctions optionnelles et assets. Un registre unique génère les listes de personnages de la console/du bus (actuellement codées séparément).


## Registre d'arbitrage et feuille de route (Orchestrateur)

Les six décisions A1–A6 ci-dessous sont **validées par Bryan le 18 décembre 2026**. Le classement et les lots restent des propositions d’exécution ; cette révision documentaire ne modifie aucun comportement ni contrat réseau. Les identifiants restent stables pour les revues ultérieures. Évaluer séparément les branches de production et le code du dépôt avant migration.

| Rang / ID | Priorité d'impact | Chantier | Sortie mesurable et dépendances |
|---|---|---|---|
| 1 — C01 | P0 intégration Igor | Aligner les listes d'identifiants du bus, de l'interface MJ et du profil Igor ; vérifier invitations, roster et reconnexion | Un client Igor identifié sans collision, invitation unique ; régression des neuf identités actuelles. Décision A1. |
| 2 — C02 | P1 risque d'architecture | Éliminer l'ambiguïté entre le serveur principal et le serveur ancien embarqué dans Encounter | Inventorier les déploiements, un contrat serveur de référence, test de capacités/compatibilité au démarrage ; aucune suppression avant inventaire. |
| 3 — C03 | P1 intégrité | Formaliser un modèle d'autorité par mode, et les transitions Table Libre/Guidé/local | Tests de bout en bout : aucune fuite du journal/ressources en Table Libre, aucune double application en Guidé ; décision A2. |
| 4 — C04 | P1 intégrité | Idempotence durable, révisions/epochs, reprise après coupure et redémarrage | Scénarios retransmission, ACK perdu, ordre inversé, changement d'epoch, crash du bus, conflit ; étude de persistance minimale A3, rétention à soumettre avant implémentation. Décider entre rejeu idempotent Wonq et livraison incertaine sans renvoi Kobe/Foof. |
| 5 — C05 | P1 règles | Alignement des interfaces action/bonus/réaction ; adapter les sémantiques inversées sans modifier les règles ni le moment de débit propre à chaque profil | Tests des réservations, annulation et refus ; conserver toutes les variantes actuelles, y compris attaques multiples / Fougue et coûts ; décision A4. |
| 6 — C06 | P1 jeu/UX | Converger sur un parcours attaque/sauvegarde mono et multicible, une carte résultat, un message de dégâts | Scénarios reproductibles avec cibles identiques, succès/échec mixte, absorbé/critique ; aucune modale redondante, tests comptés. |
| 7 — C07 | P1 maintenabilité | Kit de modules partagés versionné et migration par lots | Commencer par modules à empreinte identique (dés, multiciblage, session, tour, corrections), interfaces et fixtures avant forks du client réseau ; pas d'import CDN flottant. |
| 8 — C08 | P1 sécurité de livraison | Portes QA communes indépendantes du personnage | Suite contrat + règles + navigateur locale, tests des modes supportés (Table Libre prioritaire, Guidé maintenu pour les anciens compatibles), preuve par SHA ; bloquer P0/P1 non résolus, distinguer non testé. |
| 9 — C09 | P2 cohérence visuelle | Tokens sémantiques et composants tablette harmonisés ; conserver thèmes | Vérification CSS calculée sur les thèmes prioritaires, réaction magenta `#E879F9` validée (A5), layouts réels 1180×820 et S7 FE, pas de scroll parasite. |
| 10 — C10 | P2 performance/pérennité | Contrat FX non bloquants, accessibilité et budgets de rendu ; évaluer des briques compatibles de Pilot20 si utile, sans refonte | Mesures instrumentées sur tablette et stress de combat ; actifs communs dédupliqués, fallback clavier/animation réduite ; respecter A6. |

### Décisions validées — 18 décembre 2026

| ID | Décision validée par Bryan | Application opérationnelle |
|---|---|---|
| A1 | Igor puis les Companions actifs | Igor d'abord ; migrer ensuite les profils effectivement actifs, par lots. Tuskhan/Silas/Pik ne sont pas inclus d'office. Confirmer l'identifiant canonique d'Igor et la liste des actifs avant exécution. |
| A2 | Table Libre prioritaire ; Guidé maintenu pour les anciens | Tout nouveau Companion doit d'abord satisfaire Table Libre. Guidé n'est pas obligatoire pour les nouveaux ; préserver le mode Guidé des profils qui le supportent déjà et sa compatibilité MJ. Aucun changement de mode ou d'autorité implicite. |
| A3 | Étudier une persistance minimale des données tactiques | Étude de faisabilité et de confidentialité pour la reprise après redémarrage du bus ; aucune persistance ni garantie de restauration n'est encore décidée. Respecter les projections V5, exclure journaux privés, inventaires et ressources privées. |
| A4 | Conserver toutes les variantes actuelles des règles de sorts et du coût des actions | Mutualiser interfaces, types, rendu, transports et fonctions réellement équivalentes ; préserver règles maison, exceptions, moment de consommation, remboursements et recharges propres à chaque profil. Ne pas aligner une règle de jeu sur un autre Companion sans nouvel arbitrage explicite. |
| A5 | Réaction magenta `#E879F9` (socle majoritaire) | Token fonctionnel de référence des futures évolutions ; migration progressive de Kobe/Foof et autres divergences, sans recoloration lors de cette révision. |
| A6 | Modules communs versionnés, migration progressive | Extraction incrémentale, adaptateurs de compatibilité et versions épinglées ; pas de refonte globale autour de Pilot20. Les briques de Pilot20 peuvent être évaluées séparément sans remplacement automatique. |

### Détails restant ouverts (non arbitrés)

- A1 : identifiant canonique d'Igor et liste effective des Companions actifs.
- A2 : visibilité côté joueur de la santé ennemie marquée publique ; ne pas changer le comportement en attendant.
- A3 : périmètre exact des données tactiques persistées, durée/rétention, sécurité, restauration/expiration des salles et invitations, conflits d'epoch/révision, et stratégie de rejeu après ACK perdu. Étudier puis soumettre au propriétaire avant implémentation.
- A4 : toute modification individuelle des règles existantes, y compris qualification d'une divergence comme bug ou règle maison, requiert validation séparée ; les risques techniques restent documentés.

### Lots proposés

1. **V1.0 documentaire** : uniquement les cinq fichiers de ce référentiel, revus par QA ; aucune migration.
2. **V1.1 contrat** : C01–C04 ; fixtures de protocole et test matrice bus/MJ/client, compatibilité maintenue et rollback par version. Appliquer A1–A3 ; présenter les conclusions de l’étude de persistance et les choix techniques encore ouverts avant implémentation.
3. **V1.2 gameplay** : C05–C06 ; adaptateurs et tests aux limites sur Igor puis les Companions actifs ; Kobe, Samoth et Brackmard restent références de comparaison. Préserver les variantes et la phase de débit (A4), mesurer les parcours.
4. **V1.3 socle UI et QA** : C07–C09 ; extraire composants stables, publication versionnée, migrer progressivement Igor puis les profils actifs compatibles, contrôler la DA et le magenta de réaction (A5), puis étendre.
5. **V1.4 performance** : C10 ; mesure appareils physiques, stress prolongé et extraction incrémentale selon A6 ; aucune refonte Pilot20 planifiée.

Chaque lot produit un rapport de diff, la matrice des versions compatibles, l'état PASS/FAIL/NON TESTÉ, la procédure de rollback et la revue QA. Ne pas imposer une migration synchronisée de tous les dépôts si les contrats restent compatibles.

### Maintenance documentaire

- Dans toute mission suivante, lire les cinq fichiers de `RPG-Connect/docs` à HEAD, puis comparer les commits sources à la table de référence. Une divergence ultérieure déclenche un amendement de standard, jamais une supposition de conformité.
- **Vérifié** = comportement lu dans le code ou testé, avec référence ; **cible** = recommandation à mettre en œuvre après décision ; **décision validée** = arbitrage approuvé, non preuve de déploiement ; **inconnu** = preuve insuffisante. Une évolution fonctionnelle nécessite version, justification, impact, recette et compatibilité.
- Modifier ces cinq documents par commit documentaire séparé lorsque les conventions changent. Ne pas rétroactivement écraser une preuve liée à une ancienne version.

---

## Amendement normatif V1.1 — Manual Resource Control (20/12/2026)

**Décision validée MRC-01 à MRC-05.** Applicable à tout nouveau Companion et à la prochaine migration de chaque Companion existant (A1 : Igor puis profils actifs). Le joueur et le MJ doivent pouvoir reprendre la main selon leurs autorités respectives. Une ressource applicable non éditable est un écart bloquant de conformité ; une exception de classe absente est N/A justifié, jamais une omission.

| ID | Exigence obligatoire | Référentiel détaillé / responsable |
|---|---|---|
| MRC-01 | Correction indépendante de toutes ressources, compteurs, maximums et états applicables | [GAME_STANDARDS](GAME_STANDARDS.md) / Game Designer |
| MRC-02 | Grimoire dynamique, sorts connus/préparés et emplacements par niveau/pool | [GAME_STANDARDS](GAME_STANDARDS.md) / Game Designer |
| MRC-03 | Correction rapide en combat + édition avancée tactile, sans friction | [UI_STANDARDS](UI_STANDARDS.md) / UI Architect |
| MRC-04 | Persistance locale, publication tactique autorisée, cohérence et absence de double application | [PROTOCOL](PROTOCOL.md) / Software Architect |
| MRC-05 | Recette exhaustive par ressource et non-régression, preuves de conformité | [QA_CHECKLIST](QA_CHECKLIST.md) / QA Engineer |

L'Orchestrator exige l'inventaire des ressources de la fiche et du code, la matrice MRC par profil/mode et les résultats de recette avant de déclarer conforme. Appliquer les cinq exigences ensemble ; aucune suppression d'automatisme ni changement de règle native (A4). Les modules partagés restent versionnés et migrés progressivement (A6) ; évaluer et réutiliser les briques existantes, notamment `rpg-resources.js`, qui capture actuellement les coûts pour l'undo et n'est pas un gestionnaire complet. Un éventuel ResourceManager est une piste d'architecture, pas un nouveau module décidé ou livré.

Préserver A1–A6, en particulier Table Libre prioritaire et Guidé historique, réaction #E879F9, DA propres et étude A3 (pas de promesse de persistance serveur). Cette V1.1 est documentaire, distincte du lot « V1.1 contrat » historique et de la version des applications ou du protocole.

**État de l'audit MRC :** main du bus au [5d725b0b](https://github.com/bryantoualy-del/RPG-Connect/tree/5d725b0b237f46a0641997a937c0d41cc38650c7) inclut désormais `igor` dans le registre serveur ; Encounter main consulté inclut aussi l'ID. Les anciennes observations sur l'absence d'Igor restent des constats historiques de la baseline du 18/12, non des constats actuels ; aucune certification d'intégration ou de production n'est déduite. La conformité MRC des applications reste à auditer et tester lors de leur migration.

## Amendement V1.2 — Spell Resolution & Combat Flow

SR-01 à SR-08 s’appliquent aux sorts et incantations des Companions. L’audit des capacités de zone martiales est en lecture seule. Voir le [standard V1.2](SPELL_RESOLUTION_V1.2.md).
