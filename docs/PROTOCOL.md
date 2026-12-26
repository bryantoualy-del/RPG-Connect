# RPG Connect — PROTOCOL v1.0.1

**Amendement normatif V1.1 — Manual Resource Control (20/12/2026) :** voir la section finale de ce document. La baseline V1.0.1 ci-dessous reste historique ; les exigences MRC approuvées complètent les décisions A1–A6.

**Date :** 18 décembre 2026  
**Statut :** audit du contrat effectivement présent dans le code ; révision documentaire v1.0.1 (A1–A3 et A6), aucun changement de protocole.  
**Portée :** bus RPG-Connect, console Encounter, transports Companion. Aucune modification du fil.  
**Versions et conventions :** [ECOSYSTEM](ECOSYSTEM.md) §2 donne les commits exacts des dépôts. Les chemins et symboles de ce document se lisent à ces commits. [GAME_STANDARDS](GAME_STANDARDS.md) précise les résolutions locales ; [QA_CHECKLIST](QA_CHECKLIST.md) les scénarios.

## 1. Contrat source et limites

Source canonique de transport : [RPG-Connect/rpg-connect-server.js](https://github.com/bryantoualy-del/RPG-Connect/blob/515409b0c492b6539ea6cec35d857d1228fab81c/rpg-connect-server.js), [rpg-table-policy.js](https://github.com/bryantoualy-del/RPG-Connect/blob/515409b0c492b6539ea6cec35d857d1228fab81c/rpg-table-policy.js), [rpg-activity-protocol.js](https://github.com/bryantoualy-del/RPG-Connect/blob/515409b0c492b6539ea6cec35d857d1228fab81c/rpg-activity-protocol.js). Récepteur MJ : [Encounter/rpg-connect-mj.js](https://github.com/bryantoualy-del/Encounter/blob/bbbcbcca116ab5b166b41d45c3697edf920d65e6/rpg-connect-mj.js), notamment `send`, `command`, `onEvent`, `stateSyncPayload`, et les interceptions Table Libre vers L767–848. Clients : [Brackmard/rpg-connect-client.js](https://github.com/bryantoualy-del/Brackmard/blob/6fdb94104486536bfb01fa95fcc7feb801cf3868/rpg-connect-client.js), `companion-api.js`, `rpg-resolution.js`, `rpg-table-session.js`; Samoth et autres de la famille bridge ; [Kobe/connect.js](https://github.com/bryantoualy-del/Kobe/blob/dafe92bf4826dbd28b9d20ebb153ee2a4eddb5b2/src/kobe/connect.js), [Foof/connect.js](https://github.com/bryantoualy-del/Foof/blob/2745a7724f34f556ca17f461c40afe951d13a105/dist/connect.js), [Wonq/rpg-connect.js](https://github.com/bryantoualy-del/Wonq/blob/52f22fb0629e343f03a352720ae5721c5ae0abaf/rpg-connect.js).

**Attention :** protocole réseau **v=1**, version de négociation `protocolVersion:1`, Mode Table Libre V5 ; la version serveur est `collective-2026-12-08-wonq`. Le serveur inclus dans Encounter est `hybrid-2026-10-11-lot2` et obsolète pour V5. « v1.0.1 » ici versionne uniquement le document, pas une nouvelle API. Les exemples ci-dessous sont sérialisations des constructions du code ou fixtures existantes, valeurs d'illustration non confidentielles. Une commande autorisée n'est pas nécessairement émise par tous les clients, et une fonctionnalité du client peut être inactive dans le mode courant. Le service distant n'a pas été certifié par cet audit statique.

## 2. Transport / négociation / identité

**DÉCISION A2 (18/12/2026)** : Table Libre prioritaire pour les futures applications. Maintenir les capacités Guidé des anciens profils qui le supportent, sans obligation de Guidé pour un nouveau Companion. Déclarer explicitement les modes supportés ; ne pas convertir un échec en Guidé en mutation locale silencieuse. Priorité d'intégration A1 : Igor, puis Companions actifs. Identifiants, allowlists et enveloppes observés ci-dessous restent inchangés.

- WebSocket texte JSON : chaque message inclut `v:1`, `type` chaîne non vide. `maxPayload:65536`; le serveur rejette JSON re-sérialisé de longueur >65000. `GET /health` retourne `{ok:true,rooms:<nombre>,protocolVersion:1,serverVersion,capabilities}`.
- Serveur Node >=20, port env `PORT`/3000 ; requiert `RPG_CONNECT_GM_KEY` d'au moins 24 caractères, comparaison timing-safe, origines configurables via `RPG_CONNECT_ORIGINS` et `RPG_CONNECT_ADDITIONAL_ORIGINS` (sans liste, toute origine). Aucun exemple de clé/jeton réel dans ce document.
- Premier message obligatoirement `hello` ; rôle GM ou player. IDs canoniques minuscules : `kentaro`, `samoth`, `brackmard`, `rufus`, `nans`, `zephyr`, `kobe`, `wonq`, `foof-houn`. **Igor absent** côté bus et Encounter malgré bridge. Identité personnage ≠ ID de participant (par ex. `samoth` ≠ `cc-samoth`), ≠ ID de combat ou d'action. Les noms d'affichage ne doivent pas servir de clés.
- Salle demandée : regex `^[A-Z0-9_-]{6,32}$` insensible à la casse ; sinon aléatoire base64url 8 bytes. Invitations par personnage : token serveur aléatoire 24 bytes stable tant que salle en mémoire. Un seul socket actif par identité/salle ; remplacement ferme l'ancien avec 4001. 4002 = protocole/capacités, 4003 = accès refusé avant identification.
- Format d'invitation (Kobe/Foof parseInvite) : `RPGCONNECT|wss://<hôte>|<salle>|<characterId>|<token>`. WSS, WS accepté pour localhost / 127.0.0.1 / [::1] par clients modernes ; aucun userinfo, fragment ni query. Wonq vérifie format salle et cible. Bridge historique accepte aussi un format textuel legacy « Salle / Personnage / Invitation / Serveur » : préserver uniquement pour compatibilité.

### Capacités exactes

```js
// RPG-Connect/rpg-connect-server.js, coreCapabilities (7) :
["hybrid-resolution-v4","event-receipts","initiative-ack",
 "attack-id-ledger","authoritative-save-v1","state-revisions","condition-revisions"]
// Supplémentaires annoncées par serveur :
["table-free-v5","collective-activity-v4","manual-corrections-v4",
 "scoped-undo-v1","companion-concentration-v1","reaction-transactions-v1",
 "triggered-effects-v1","player-save-requests-v1"]
```

Le serveur annonce 15 capacités au total. Il exige toutes les capacités core dans `clientCapabilities`, toutes les `requiredCapabilities` doivent être proposées par serveur, et `table-free-v5` doit être annoncé par client si salle Table Libre. La salle nouvellement créée est Table Libre par défaut, sauf demande `sessionMode:"guided"` valide ; si salle existante, son mode prévaut. La Console MJ requiert collectivité, corrections et player saves en plus du core. Les bridges requièrent aussi concentration/réactions/triggers. Kobe, Foof, Wonq requièrent Table Libre uniquement et ferment si le welcome annonce un autre mode. Ces clients déclarent des capacités core pour négocier mais cela ne démontre PAS une implémentation complète du Guidé.

Exemple de hello joueur moderne (Kobe/Foof/Wonq) :

```json
{"v":1,"type":"hello","role":"player","protocolVersion":1,
 "requiredCapabilities":["table-free-v5"],
 "clientCapabilities":["table-free-v5","hybrid-resolution-v4","event-receipts","initiative-ack","attack-id-ledger","authoritative-save-v1","state-revisions","condition-revisions"],
 "room":"TABLE2","characterId":"kobe","token":"<token-personnel>"}
```

Exemple de hello MJ (forme construite par Encounter, `current.onopen`) :

```json
{"v":1,"type":"hello","role":"gm","protocolVersion":1,"sessionMode":"table-free",
 "requiredCapabilities":["collective-activity-v4","manual-corrections-v4","hybrid-resolution-v4","event-receipts","initiative-ack","attack-id-ledger","authoritative-save-v1","state-revisions","condition-revisions","player-save-requests-v1"],
 "clientCapabilities":["collective-activity-v4","manual-corrections-v4","hybrid-resolution-v4","event-receipts","initiative-ack","attack-id-ledger","authoritative-save-v1","state-revisions","condition-revisions","player-save-requests-v1","table-free-v5"],
 "room":"TABLE2","key":"<clé-MJ>"}
```

## 3. Catalogue des messages d'enveloppe (exhaustif pour le serveur)

Tous les types sont listés ici en tant que `message.type`, à distinguer du sous-type `event.type` ou d'un événement DOM local. `P` joueur/Companion, `M` MJ, `B` bus.

| Type exact | Direction | Champs spécifiques et traitement |
|---|---|---|
| `hello` | M/P→B | `role,protocolVersion,clientCapabilities,requiredCapabilities?,room`; M `key,sessionMode?`; P `characterId,token`. |
| `welcome` | B→M/P | `room,role,protocolVersion,serverVersion,capabilities,characterId?`; payload `sessionMode,modeRevision`, M aussi `players`. |
| `invite` | M→B→M | Requête `characterId`, retour `room,characterId,payload:{token}`. |
| `roster` | B→M | `room,payload:{players:[{characterId,online,state,resolution}]}`, state/resolution null possibles. |
| `table-presence` | B→P | `payload:{gmOnline:boolean}`, seulement Table Libre. |
| `session:set` | M→B | `mode:'table-free'|'guided',expectedRevision` (CAS). |
| `session-mode` | B→M/P | `payload:{mode,revision,conflict?}` ; si conflit, uniquement réponse au MJ. |
| `state` | P→B→M | `state`, sortie enrichie `room,characterId`; projection tactique en Table Libre. |
| `event` | P→B→M | `event` ; sortie `room,characterId,event` enrichi. |
| `ack` | B→P | `id,result?` ; `local-only` si filtré V5, `ignored-resolution-generation` si périmé guidé. |
| `event-ack` | M→B | `id`; retire l'événement de pendingEvents (pas un feedback direct au joueur). |
| `command` | M→B→P | `characterId,event`; bus fixe `room`. |
| `queued` | B→M | `id,characterId,online?`; `result:'local-only'` si rejet V5. |
| `command-ack` | P→B→M | `id,result?`; transfert au MJ avec characterId uniquement si commande encore pendante et détenue par ce joueur. |
| `activity-publish` | M→B | `payload` activité publique. Ignoré en Table Libre. |
| `activity` | B→M/P | `room,payload` activité enrichie ; publié uniquement en Guidé. |
| `activity-ack` | B→M | `id,payload` activité canonique, même si ID déjà reçu. |
| `activity-sync` | B→M/P | `room,payload:{serverEpoch,entries}`; [] en Table Libre. |
| `error` | B→M/P | `message,code?` ; négociation incompatible ajoute le protocole et ferme 4002. |

Ping/pong WebSocket natif chaque 30 s, terminate si un cycle sans pong. Aucun type applicatif ping/pong.

## 4. Enveloppe d'action et commandes

```json
{"v":1,"type":"event","event":{"id":"samoth-attack-1","type":"attack:rolled",
 "characterId":"samoth","timestamp":"2026-12-18T18:00:00.000Z",
 "payload":{"attackId":"samoth-attack-1","roll":23}}}
```

Structure issue de fixture `RPG-Connect/rpg-connect-protocol.test.js:32-33`. Le bus exige `event.id` chaîne ≤120 caractères, `event.type` chaîne, `event.characterId` égal à socket auth. L'événement remis au MJ est enrichi `serverEpoch,serverOrder,serverTime`. Les clients bridge ajoutent **selon flux** `stateEpoch,stateRevision,eventId,combatId,round,turn,resolutionGeneration,payload.combatId`. `payload.actionId,parentActionId,attackId,saveId,requestId,targetId` identifient les opérations métier, non tous obligatoires au niveau serveur. Les chaînes de sous-type des commandes doivent matcher `^[A-Za-z][A-Za-z-]*:[A-Za-z][A-Za-z-]*$`.

### 4.1 Catalogue autorisé des commandes MJ (41 sous-types, exhaustive bus)

Tout passe dans message `command`. La liste ci-dessous reprend exactement le Set `allowed` du bus. **T** = autorisée également Table Libre (après projection restrictive §5). **G** = Guidé seulement ; client Tables-only les ignore ou les rejette. Le bus ne valide pas en profondeur chaque payload ; contrôler le récepteur et les fixtures. Les champs sont les familles effectivement manipulées, pas un JSON Schema complet.

| Famille | Sous-types exacts | Champs / contexte observés | Mode |
|---|---|---|---|
| Synchronisation | `state:sync` | `version:1,combatId,syncEpoch,syncRevision,groupRevision,conditionRevision,session,machine,conditionActors,targets` ; en Guidé aussi health, pending, selected ids, mechanics, turn | T+G |
| Cibles | `targets:set`, `target:clear` | `targets,selectedTargetId,selectedTargetIds` (ces IDs de sélection ne traversent pas la whitelist T), révisions | T+G |
| Info | `message:gm` | `text,session`; Guidé session peut porter résultats d'attaque/effet | T+G |
| Initiative | `initiative:request`, `initiative:retry` | `requestId,participantId,round,text` ; participantId hors whitelist T (utiliser requestId) | T+G |
| Tour | `turn:grant`, `turn:close`, `defense:turn-ended` | `session`, round/activeParticipantId ; callback d'expiration défense côté bridge | T+G |
| Tour arbitré | `turn:next`, `turn:end-rejected` | texte/contexte du tour et actions en attente | G |
| PV | `hp:damage`, `hp:heal`, `hp:set`, `tempHp:set` | `amount,options` ou `value` ; options santé autoritative (before/after) selon cas | G |
| Ressources | `resource:set` | `key,value` | G |
| Inventaire | `inventory:add`, `inventory:update`, `inventory:remove` | `item` ou `id` | G |
| Conditions | `conditions:set` | `conditions,mechanics,syncEpoch,conditionRevision` | G |
| Corrections / mode individuel | `correction:result`, `resolution:accepted` | `requestId,ok,key,before,after,state,error` ; résolution `mode,generation` | G |
| Attaque | `attack:decision`, `attack:grant` | `attackId,hit` ; grant `requestId,actionId,combatId,targetId,characterId,cancelled,attackAdvantage` | G |
| Attaque ennemie | `enemy:attack-result` | `hit,damageType`, autres résultats du MJ | G |
| Sauvegarde cible | `save:result` | `requestId,saveId,cancelled,error`, résultats de sauvegardes | G |
| Concentration | `concentration:request`, `concentration:break`, `concentration:ack` | `requestId`, contexte, résultat et concentration locale | G |
| Réactions | `reaction:requested`, `reaction:request`, `reaction:grant`, `reaction:closed` | `reactionId,combatId,optionId,targetId,triggerMode` | G |
| Triggers | `trigger:request`, `trigger:ack` | `requestId,combatId` et contexte de l'effet | G |
| Sauvegarde du PJ | `player-save:request`, `player-save:ack` | `requestId,ability,dc`, modificateurs/états contextualisés | G |
| Undo transactionnel | `undo:prepare`, `undo:commit`, `undo:finalize`, `undo:abort` | `actionId,revision,originRequired?,state?` et contrôle de cohérence | G |

**Écart vérifié :** Encounter tente aussi `command(...,'damage:resolved',result)` dans interruptions d'attaques de Kentaro et d'arme spirituelle Zéphyr (`rpg-connect-mj.js` L539/L612). Ce sous-type **n'est pas dans allowed** : bus répond « Commande non autorisée » en Guidé, et l'envoi est bloqué en Table Libre. Le chemin standard de résultat passe par `message:gm` avec session `phase:'damage-resolved',damageResult`. À tester/corriger séparément ; ne pas documenter `damage:resolved` comme commande valide.

### 4.2 Catalogue des événements joueur observés

En Guidé, le bus n'a **pas de whitelist de sous-types événement joueur** ; il contrôle authentification, ID, mode/generation, puis relaie (sauf état périmé). Liste statique issue des émetteurs `CompanionAPI.emit/emitLocal`, `RPGConnect.sendEvent/event`, fonctions dynamiques `RPGHealth.transmit`, `RPGReactions.transmit`, `RPGUndo.reply`, `rpg-connect-mj.js/onEvent` et modules d'autorité. Elle est exhaustive par familles littérales retrouvées, non promesse que chaque variante est consommée dans chaque personnage. Le modèle canonique Table Libre n'autorise rigoureusement que les deux premiers.

| Famille | Événements joueur / locaux inspectés | Acteurs et contenu |
|---|---|---|
| Initiative et fin de tour | `initiative:rolled`, `turn:end-request` | T+G ; détails §5. |
| Publication d'état | `state:changed`, `hp:changed`, `tempHp:changed`, `resource:changed`, `inventory:changed`, `turn:started` | Bridge API : state complet ou before/after/key/turn. En T : seul `state` d'enveloppe via projection, sous-types non transmis. |
| Attaque | `attack:prepare`, `attack:prepare-cancel`, `attack:rolled`, `attack:pending-hit`, `attack:hit`, `attack:miss`, `attack:damage`, `attack:decision-applied`, `attack:revise`, `attack:batch-rolled`, `attack:batch-resolved` | G ; variantes Samoth pour batch, Rufus pour revise. Identifiants transaction, actor, cible, roll/amount/components. |
| Sélection | `target:selected`, `targets:changed`, `target:condition` | Bridge / application d'états, `targetId,target,targets` et condition. |
| Sorts et sauvegardes adverses | `spell:cast`, `save:request` | Guidé MJ examine le spell:cast ; demande de sauvegarde identifiée et cibles. |
| Santé / effet / objet | `heal:request`, `tempHp:request`, `maxHp:request`, `revive:request`, `effect:request`, `effect:feedback`, `object:batch-request`, `object:order-request` | Modules santé/effets/inventaire ; actionId, combatId, cible(s), quantité, origine. |
| Jet de sauvegarde du PJ | `player-save:result` | `requestId`, résultat, tentative finalisée. |
| Concentration | `concentration:result` | `requestId`, resultat et `concentrationAfter` ; transmis avant ack uniquement si controlled. |
| Réactions | `reaction:intent`, `reaction:options`, `reaction:claim`, `reaction:decline`, `reaction:resolve` | `reactionId,combatId,optionId,targetId,options[]`, résultat ; transaction de la réaction. |
| Déclencheur / instruction | `trigger:result`, `instruction:intent` | Requête + réponse contextuelle ; Brack instruction d'allié. |
| Invocation | `summon:created`, `summon:order`, `summon:removed`, `summon:damage` | Capacités spécifiques Samoth/Kentaro ; actorId/owner selon autorité. |
| Correction | `correction:request`, `correction:cancel`, `correction:local`, `correction:resolved` | `requestId,combatId,key,before,after,reason`, `ok` ; local n'implique pas traitement MJ. |
| Mode individuel guidé | `resolution:mode`, `resolution:reconcile` | `mode:'free'|'encounter',generation`, état de rapprochement. Différent de `session:set`. |
| Annulation | `action:undo-request`, `undo:performed`, `undo:prepared`, `undo:ack`, `undo:finalized` | actionId, revision, ok, error ; dialogue avec commandes undo:* . |
| Événements internes / projections | `companion:ready`, `conditions:changed`, `round:changed`, `state:synced`, `damage:resolved` | Locaux/notifications/API, pas contrats de mutation réseau synchrones ; certains peuvent traverser le transport historique G générique. `companion:ready` explicitement ignoré. |

Limite de couverture : types construits dynamiquement à l’exécution non tous énumérables par scan littéral ; le serveur Guidé accepte tout sous-type joueur conforme à son enveloppe et politique, donc le catalogue n’est pas une whitelist normative du Guidé. Aucun flux non observé n’est recommandé.

Les événements UI DOM `rpg-connect:authority`, `rpg-table:context`, `rpg-table:mode`, `rpg-resolution:change`, `companion:event`, `rpg-health:notice`, `rpg-health:resolved`, etc. ne doivent pas être enveloppés arbitrairement en messages du bus. `journal:event` est une catégorie repérée en console, ne pas en déduire une API de publication : activité publique utilise `activity-publish`.

## 5. Table Libre : contrat autoritaire minimal

### 5.1 Projection de l'état PJ

```json
{"v":1,"type":"state","state":{
 "characterId":"samoth","characterName":"Samoth",
 "stateEpoch":"a","stateRevision":4,
 "hp":{"current":51,"max":72,"temp":0},"ac":15,
 "statuses":[],"concentration":false,
 "turn":{"action":true,"bonus":false,"reaction":false}
}}
```

Exemple construit sur fixture `RPG-Connect/rpg-table-policy.test.js:L39-43`. `tacticalState` accepte seulement `characterId,characterName,portrait,stateEpoch,stateRevision,hp,ac,statuses,concentration,updatedAt`, puis `turn:{action,bonus,reaction}`. PV seulement current/max/temp ; concentration convertie en booléen. La console Table Libre (`bindState`) rejette état avec ID incohérent, PV max<1/négatifs/non finis, ancien epoch/revision <= ; borne courant à max, inverse availability en actionUsed/bonusActionUsed/reactionUsed. Ne jamais transmettre de jet/dégât, ressources détaillées, sorts, inventaire, journal privé dans un état Table Libre. La whitelist n’est pas un JSON Schema récursif : des champs permis comme statuses/conditions/machine sont copiés tels quels ; elle ne suffit pas à garantir l’absence de données malformées ou privées injectées dans ces champs par un client défectueux. CIBLE : validation de forme et bornes récursives. Ne pas déduire visibilité d'un simple CSS.

**Exceptions de support explicitement étroites :**
- Zéphyr uniquement et concentration vraie : `blessing:{id,room,remaining,targets}`, id `^[\w-]{1,64}$`, room `^[\w-]{6,32}$`, remaining entier 1..10, targets liste 1..5 d'IDs ≤120, dédoublonnée. Encounter reflète la déclaration d'effet, pas le jet.
- Kobe uniquement : `inspirations:[{id,room,target,expiresAt}]`, dernières 20 valides, expiration dans ]maintenant, maintenant+610000] ms ; target exclusivement Rufus/Kentaro/Wonq ; id/room même format. Consommation par ces trois Companions `usedInspiration:<id>`. Encounter injecte une condition « Inspiration bardique · d10 » ; aucune autre cible n'est actuellement autorisée par le bus.
- Pour chaque état, ne pas confondre booléen `turn.reaction:false` avec absence du champ : unknown doit rester distinct de consommée.

### 5.2 Projection Encounter → PJ

`tacticalPayload` garde uniquement : `version,combatId,syncEpoch,syncRevision,groupRevision,healthActorId,round,activeParticipantId,session,machine,text,requestId`, `conditionActors` et `targets`. Le sous-objet session peut contenir `phase,markerOnly,activeCharacterId,activeName,activeKind,round,turnIndex,activeParticipantId,turnStartRevision,summonActor,combatId,syncEpoch,sessionRevision,text,resetCombat,ready`. Groupe : `id,name,portrait,role,kind,ownerId,companionId,initiative,activeTurn,conditions`; pour non-enemy également PV/CA/action/bonus/reaction/concentration/lifeStatus/usedInspiration ; PV et CA ennemi uniquement avec `publicHealth:true` / `publicAc:true` en entrée du filtre. Cibles `id,name,portrait,creatureType,boss,conditions` (pas PV/CA). Ces deux listes ne portent pas la même sémantique.

```json
{"v":1,"type":"command","characterId":"samoth","event":{
 "id":"sync-42","type":"state:sync","characterId":"samoth","payload":{
 "version":1,"combatId":"fight-1","syncEpoch":"mj-epoch-1","syncRevision":42,"groupRevision":43,
 "healthActorId":"cc-samoth",
 "session":{"phase":"fight","activeCharacterId":"samoth","activeParticipantId":"cc-samoth",
    "round":1,"combatId":"fight-1","syncEpoch":"mj-epoch-1","sessionRevision":42,"turnStartRevision":7,"markerOnly":false},
 "conditionActors":[{"id":"cc-samoth","companionId":"samoth","name":"Samoth","kind":"player","activeTurn":true,
   "health":{"current":51,"max":72,"temp":0},"action":true,"bonus":false,"reaction":false,"conditions":[]},
  {"id":"enemy-1","kind":"enemy","name":"Cultiste","conditions":[]}],
 "targets":[{"id":"enemy-1","name":"Cultiste","creatureType":"humanoid","boss":false,"conditions":[]}]
}}}
```

Structure de `Encounter/stateSyncPayload` et `RPG-Connect/tacticalPayload`, exemple réduit. `groupRevision` et `sessionRevision` indépendantes. Les effets et données privées ne doivent pas être glissés dans un champ libre.

### 5.3 Initiative

```json
{"v":1,"type":"command","characterId":"samoth","event":{"id":"gm-init-1","type":"initiative:request","characterId":"samoth","payload":{"requestId":"fight-1"}}}
```

Fixture `rpg-connect-protocol.test.js:L30`. Joueur transmet :

```json
{"v":1,"type":"event","event":{"id":"init-1","type":"initiative:rolled","characterId":"kobe","payload":{"requestId":"fight-1","dice":[13],"chosen":13,"bonus":4,"total":17,"mode":"manual"}}}
```

Kobe `initiative()` et Wonq `sendInitiative()` ; bonus différent par personnage. Foof `initiative()` n'envoie que `requestId,total` : Encounter accepte total fini, `dice` et `chosen` absents, bonus 0 par défaut, mode normal. CIBLE : émettre tous les champs réel du jet normalisés sans inventer des valeurs. En Table Libre, initiative est le seul jet dont résultat traverse volontairement le bus. ACK = réception serveur, validation MJ séparée ; Encounter refuse requestId périmé, combat pas en préparation, rejoue snapshot si déjà reçu.

### 5.4 Fin de tour et contexte

Exemple réel issu de fixture `rpg-table-policy.test.js:L70-85` :

```json
{"v":1,"type":"event","event":{"id":"end-7","type":"turn:end-request","characterId":"samoth","payload":{"participantId":"cc-samoth","turnStartRevision":7}}}
```

Le MJ valide phase `fight`, controller courant == characterId, combatId si fourni et égal à fight.requestId, participantId si fourni, turnStartRevision si défini, ID non vu. En mode Table, il journalise seulement « le MJ garde la main » (pas d'avancement automatique). `markerOnly:true` corrige l'affichage du marqueur, ne réinitialise pas les actions. Clé de tour robuste = salle/endpoint + combatId + activeParticipantId + turnStartRevision. **Écarts** : Bridge et Wonq/Foof envoient participantId/turnStartRevision et combatId selon code ; Kobe `signalTurnEnd` envoie `{turn,actionId:key}` et pas combatId/participantId/turnStartRevision au réseau ; contrôles optionnels MJ alors moins forts. CIBLE : convergence vers champs explicites de Wonq + reçu persisté.

### 5.5 Pourquoi HP/états/ressources ne sont pas des commandes MJ

Le bus rejette par `tableCommand` toutes commandes hors whitelist Section 4.1, y compris `hp:set,tempHp:set,conditions:set`. Encounter bloque lui-même ces trois commandes ; les clients bridge et Kobe disposent néanmoins de branches de traitement de corrections manuelles (Kobe avec confirmation, bridge condition précédente/expectedValue). **Ces branches ne sont pas joignables dans le V5 audité via serveur normal** et ne doivent pas être érigées en standard réseau actif. C'est confirmé explicitement par `rpg-table-policy.test.js:L18-38`. La gestion des dégâts en Table Libre reste locale : aucun `attack:damage` ni `heal:request` n'est relayé (le serveur ACK local-only s'il en reçoit), le changement de PV est ensuite publié par le Companion propriétaire.

## 6. Guidé / transactions de combat historiques

Ce paragraphe ne prescrit pas d'activer le Guidé. Les profils Kobe/Foof/Wonq n'en fournissent pas un client opérationnel au commit étudié.

### Attaque guidée

1. Cible sélectionnée par ID Encounter. `attack:prepare` (si applicable) avec requestId/actionId/combatId/targetId ; `attack:grant` autorise ou annule.
2. `attack:rolled` (actor, attackId, total/roll, nat, crit, detail, dice, targetId) + `attack:pending-hit`; le transport verrouille la cible de l'attaque à attackId (ne pas re-sélectionner au moment du dommage).
3. MJ `attack:decision` avec hit et attackId ; client applique uniquement attaque correspondante, émet hit/miss.
4. Si touché, le Companion émet le dommage brut avec attackId, actor, amount, components typées ; Encounter vérifie transaction, propriétaire, décision vraie, combat et cible, refuse incapacitation/doublon et calcule dommages effectifs. Son ledger `rpgAppliedAttacks` empêche la double déduction. Réponse `message:gm` session damage-resolved ; un résultat peut être rejoué sans réappliquer.

```json
{"v":1,"type":"command","characterId":"samoth","event":{"id":"gm-attack-1","type":"attack:decision","characterId":"samoth","payload":{"attackId":"samoth-attack-1","hit":true}}}
```

```json
{"v":1,"type":"event","event":{"id":"samoth-attack-1:damage","type":"attack:damage","characterId":"samoth","combatId":"fight-1","payload":{"attackId":"samoth-attack-1","actor":"samoth","targetId":"enemy-1","amount":7,"components":[{"amount":7,"type":"feu"}],"beforeTurnDamage":0,"afterTurnDamage":7,"combatId":"fight-1"}}}
```

Exemples issus de constructions `Brackmard/companion-api.js` `sync()` et `rpg-connect-client.js` subscriber + Encounter onEvent. L'ancien bridge peut inférer components depuis textes du journal si `bridge.lastDamage` absent (source de divergence) ; **CIBLE** : toujours composants structurés, aucun scraping du texte dans la nouvelle architecture. Le round/turn et actionId doivent être cohérents avec le contexte ; ne jamais déduire doublement le même dégât.

### Sauvegarde guidée

`rpg-multi-target.js/requestSave(effect)` compose `saveId,actionId,parentActionId,targetMode,maxTargets,damageRollMode,targetId,target,targets`; choix simple ou multi, aucun envoi si cible vide. Mode partagé `damageRollMode:'shared'` par défaut. Les champs effect (ability, dc, conséquence et données de dégâts) sont portés par le sort/règle. Exemple représentant le code :

```json
{"v":1,"type":"event","event":{"id":"save-1","type":"save:request","characterId":"samoth","payload":{"saveId":"save-1","actionId":"action-1","parentActionId":"action-1","ability":"DEX","dc":17,"targetMode":"multi","maxTargets":3,"damageRollMode":"shared","targetId":"enemy-1","target":{"id":"enemy-1","name":"Cultiste"},"targets":[{"id":"enemy-1","targetId":"enemy-1","name":"Cultiste"},{"id":"enemy-2","targetId":"enemy-2","name":"Garde"}]}}}
```

Réponse `save:result` avec IDs correspondants, annulation possible ; calcul et ledger par `Encounter/rpg-save-authority.js`. Les JdS imposés au PJ suivent transaction distincte `player-save:request` → `player-save:result` → `player-save:ack`, et concentration `concentration:request` → `concentration:result` → `concentration:ack` ou break. Ne pas confondre un résultat local d'attaque avec résultat de sauvegarde de la cible.

### Santé et autres effets guidés

Exemple fixture `RPG-Connect/rpg-connect-protocol.test.js:L34-39` — `hp:damage` puis `command-ack` :

```json
{"v":1,"type":"command","characterId":"samoth","event":{"id":"gm-command-1","type":"hp:damage","characterId":"samoth","payload":{"amount":7}}}
```

```json
{"v":1,"type":"command-ack","id":"gm-command-1","result":"applied"}
```

`hp:heal` et `hp:damage` utilisent `amount`, `hp:set` et `tempHp:set` utilisent `value`, `resource:set` utilise `key,value`. Effets plus complexes : `RPGHealth` transmet une intention avec **actionId** stable et ID d'envoi distinct (attempt n+UUID) ; Encounter `rpg-health-authority.js` déduplique métier et traite dégâts selon PV temp, PV, vie/stabilisation. Les réactions utilisent `reactionId` stable, intent → request → options/claim/decline → grant → resolve → closed ; `RPGReactions` garde ledger et répète résultats. L'undo coordonné utilise prepare/prepared → commit/ack → finalize/finalized (ou abort), révision et actionId, contrôle de préconditions, prévient restauration d'une ressource déjà utilisée par une opération ultérieure. Références `Brackmard/rpg-undo.js`, `rpg-reactions.js`, `rpg-corrections.js`, `Encounter/rpg-reaction-authority.js`, `rpg-health-authority.js`. Les particularités des personnages doivent rester dans leur couche, pas dans un nouveau sous-type improvisé sur le bus.

### Mode individuel historique et changement de salle

En Guidé, `resolution:mode` payload `mode:"free"|"encounter",generation:entier sûr` ; bus refuse générations plus anciennes et événements hors résolution si policy=free ou génération différente. En Table Libre les événements résolution ne franchissent pas la whitelist. Changement de salle : `session:set` avec expectedRevision (CAS) → `session-mode`; si changement effectif, bus vide pending/pendingEvents, projette états si bascule en Table Libre. Clients bridges purgent file historique et acceptent mode ; Kobe/Foof/Wonq quittent le Guidé. **CIBLE** : confirmation d'impact/données pendantes avant changement — pas de bascule silencieuse en plein combat.

## 7. Reconnexion, snapshots, garantie et idempotence

| Niveau | Mécanisme vérifié | Limite / comportement à respecter |
|---|---|---|
| Bus | `room.seen` Set (3000 IDs), `pendingEvents` max 1000, `pending` max 200, rejeu chaque 1500 ms, ACK distincts. | Volatil ; limites rejettent nouveau message sans supprimer existants. Une commande réutilisant ID conserve précédente si pendante ; aucun fingerprint global. Seen est partagé par salle, pas par client. Ne jamais utiliser un compteur seul sans scope. |
| Bus state | watermark characterId : epoch + revision, ensemble des epochs retraités. | Rejette plus ancien (<) ; même revision acceptée par serveur, Encounter Table rejette <=. Possibles divergences si contenu change sous même revision. |
| Bus salle | `welcome` MJ: roster + événements en attente ; `welcome` player: commandes pendantes, activité sync et présence ; perte MJ en Table Libre efface commandes pendantes (pas événements joueurs). | Redémarrage bus perd salle/token/queues/état, pas restauration durable. Via `/health`, vérifier version ; réinviter si salle perdue. |
| Encounter | `seenEventIds` max 1200, `stateWatermarks`, `attackTargets`, ledgers `rpgAppliedAttacks`, sauvegarde runtime ; persist puis event-ack (via journal si guidé). | Garantie métier dépend aussi du ledger, pas du transport seul. Délais et combatId invalides doivent entraîner rejet ou résolution orale, pas mutation implicite. |
| Bridge 7 clients | sessionStorage outbox, émission/rejeu toutes 1500 ms ; localStorage seen 250, invitation et targets ; active retry `min(30000,900*2**min(retry++,5))`, snapshot de contexte, `RPGTable` n'ouvre qu'un nouveau marqueur non markerOnly. | Table Libre purge outbox au welcome/session-mode ; reconnexion d'une fin non ACK peut donc différer des clients dédiés. onclose ne filtre pas systématiquement 4001 (Brack) : risque de boucle de remplacement entre onglets, à reproduire. |
| Kobe | SHA-256 `operationId(scope,event)` avec endpoint/salle, `state.receipts` persistés, Web Locks, `retired` epochs, génération socket, chaîne async sérialisée ; backoff 1s à30s. | Aucun outbox/rejeu sur reconnexion, signal incertain et annonce orale ; 400x stoppe la reconnexion et efface invitation. Les commandes de revue explicite sont filtrées par mode V5. |
| Foof | `foof-houn.table-cursor.v1` persiste epoch/révision/derniers 30 retraités scope endpoint/salle ; `tableTurns`, `initiativeKeys`; garde socket generation ; backoff 1s à30s ; 400x arrêt. | Reprise prudente sans rejeu événement, texte livraison incertaine ; end() rejette si manque contexte. ACK initialisation avant certitude de validation MJ. |
| Wonq | Reçus `initiatives`/ `ends` persistés ; resoumission **même ID** non ACK à table-presence ou snapshot ; clés scope salle/endpoint gérées par histoire (turnKey compose combatId, participant, revision) ; backoff 1s à30s, 400x arrêt. | Ne pas généraliser sans tests de restauration et retention serveur ; divergence volontaire avec politique no replay Kobe/Foof. |

`ack` / `queued` ne veulent pas dire « action appliquée ». Faire apparaître réception serveur, validation MJ, erreur, incertitude/retour oral. **CIBLE :** identifiants globaux stables (UUID), scope de salle/combat, empreinte payload canonique et type, outbox versionnée si réémission approuvée ; rejeter même ID + contenu différent, ne jamais renvoyer action avec nouvel ID pour résoudre une incertitude. Tester reconnexion du MJ et du PJ séparément, reprise d'ancien epoch, même revision avec contenu différent, socket remplacé (4001), reset du processus serveur, saturation des files. Ne jamais faire passer une correction de marker pour un nouveau tour.

### Étude de persistance tactique après redémarrage (A3)

**Décision validée :** étudier une persistance minimale des données tactiques, sans engagement d'implémentation. Le bus audité reste volatil ; les clients ne doivent pas promettre de restauration après redémarrage.

Livrable attendu de l'étude, à faire approuver avant tout changement du fil ou du stockage :

- Inventorier les champs indispensables à la projection publique (salle, participants, tour, révisions/epochs, états tactiques autorisés) et justifier chaque donnée conservée ; aucun journal privé, inventaire, détail de ressources privées ni jet privé Table Libre.
- Comparer la restauration des snapshots tactiques avec réconciliation depuis les clients et le MJ ; distinguer reprise de socket, redémarrage processus, perte/expiration de salle. Conserver l'autorité locale des Companions en Table Libre.
- Définir isolation de salle, accès/identités, protection des invitations et secrets, rétention/expiration, migration/restauration, stratégie de conflit et idempotence. Ne pas restaurer une commande périmée ni réexécuter des dégâts/soins à partir d'un snapshot.
- Proposer coûts, dépendances, plan de rollback et scénarios QA-W10 ; statuer séparément sur conservation des reçus, outbox/rejeu, ACK perdu et durée de rétention. Ces options restent ouvertes.

### Activité guidée

`rpg-activity-protocol.js/publicActivity` requiert un id non vide ≤120 et texte ; projection `id,combatId,actor,action,target,text,stage,kind,effect,significant`, champs numériques finis `round,turn,roll,damage,heal` bornés 0..100000. Chaînes bornées de 40–600 caractères ; `appendActivity` retient 500 entrées et 2000 IDs, enrichies serverEpoch/order/time. Fixture `rpg-connect-protocol.test.js:L81-91` :

```json
{"v":1,"type":"activity-publish","payload":{"id":"migration-activity","text":"Rufus attaque","damage":7}}
```

Pas de publication en Table Libre, pas d'inventaire/journal privé envoyé comme activité. Les clients n'ont pas le droit de publier directement l'activité en Guidé.

## 8. Matrice de compatibilité et divergences à traiter

| Companion | Table V5 (code) | Guidé (code) | Limite explicite |
|---|---|---|---|
| Brackmard/Samoth/Nans/Rufus/Zephyr/Kentaro | handshake, `RPGTable`, projection et marqueurs | bridge + modules historiques | variantes connect-client/turnbar/health ; vérifier tests de chaque mécanisme, pas label de compatibilité globale. |
| Kobe | V5 only, state + initiative/end | Non | fin sans contexte explicite complet ; aucun rejeu, branches review corrections bloquées par V5. |
| Foof Houn | V5 only | Non | initiative total seul ; cursor persistent ; pas de replay. |
| Wonq | V5 only | Non | rejeu même ID, inspiration consommable ; scripts dédiés historiques. |
| Igor | Transport V5/Guidé copié ; **pas d'autorisation ID serveur/MJ** | Non établi | ajout enregistré et tests d'intégration indispensables. |
| Tuskhan/Silas/Pik | Aucun WebSocket observé | Aucun | fonctionnement autonome uniquement à cette baseline. |
| Pilot20 (adjacent) | readiness sans socket | readiness/intent sans transport | six IDs legacy ; Forge exige capacité absente. |

| ID | Anomalie/écart et impact | Cible |
|---|---|---|
| PRO-01 P0 pour Igor | `characters` bus + `ids` Encounter n'incluent pas Igor. Reproduction : requête invite pour igor → Personnage inconnu. | registre partagé + intégration validée. |
| PRO-02 P1 | serveur Encounter obsolète : pas Table Libre. | usage canonique du vrai bus, CI pin commit, /health. |
| PRO-03 P1 | `damage:resolved` envoyé comme commande dans branches d'annulation Kentaro/Zéphyr hors whitelist. | confirmer correction via message:gm canonique ou ajout contractuel versionné. |
| PRO-04 P1 | Kobo end-turn contexte incomplet vs validation optionnelle ; événements tardifs pas aussi strictement rejetés. | même contexte métier fort partout. |
| PRO-05 P1 | stratégies outbox/replay divergentes, fenêtre dédup finie et RAM. | décider du modèle de livraison, receipts et test de reprise. |
| PRO-06 P1 | remplacement socket côté bridge sans filtre 4001 systématique ; risque de duel de reconnexion. | stop égale perte autorité et reconnexion explicite. |
| PRO-07 P2 | Foof initiative avec total seul ; Kobe masque santé ennemi même disclosure explicite via publicGroup. | standardiser les champs et arbitrer disclosure. |
| PRO-08 P2 | branches Table corrections obsolètes malgré rejet voulu, selectedTargetId non conservé au filtre. | supprimer/clarifier branches après test et décision, conserver sélection locale. |
| PRO-09 P2 | snapshots même revision traités différemment bus/Encounter ; anciens epochs et retired non bornés bus. | schéma exact et conflits de payload, métriques/TTL approuvés. |

## 9. Conditions de future évolution (CIBLE, aucune application directe)

1. Ajouter un sous-type seulement si besoin de jeu approuvé et étude de compatibilité ; définir mode, rôle, version, directions, champs exigés et bornes, erreur, ACK/rejeu. L'autorité reste locale pour PJ en Table Libre ; pas de fuite par payload flexible.
2. Fixtures JSON pin commit des émetteurs/récepteurs ; test positif et rejet (mauvais rôle, identité, combat, doublon identique/différent, epoch/révision). Construire un validateur unique par enveloppe + payload.
3. Déployer bus compatible avant clients, conserver version/feature negotiation, option de rollback ; en CI, lancer tests contre le dépôt RPG-Connect canonique et non le serveur obsolète d'Encounter.
4. Mutualiser transport et contrats via modules versionnés et adaptateurs (A6), migration progressive Igor puis profils actifs (A1), sans changement des règles natives de sorts/coûts (A4).
5. Voir [QA_CHECKLIST](QA_CHECKLIST.md) : tests réseau réels, tablette, rupture et reprises ; aucun changement de protocole pendant l'audit actuel.

---

## Amendement normatif V1.1 — MRC-04 · intégrité, autorité et persistance

Exigence cible obligatoire, **sans nouvelle API ni changement du protocole v=1 dans cette révision documentaire**. Une correction est une mutation d'état explicite, distincte d'une action de jeu : un seul chemin métier validé et atomicité pour les champs couplés, ID stable et révision/epoch selon contrat applicable, pas de double débit, double restauration, événement de dégâts/soins fictif ni boucle écho. Réutiliser les structures natives et les modules versionnés (A6), documenter l'autorité champ par champ et éviter tout second compteur miroir.

- **Table Libre V5** : le Companion propriétaire corrige localement et publie seulement les champs autorisés par `tacticalState` (PV/CA/états/concentration/économie d'action ; conserver les exceptions de partage expressément existantes telles que bénédiction/inspiration et leurs contraintes). Encounter reflète cette projection ; slots, détails des charges et grimoire restent privés. Le MJ peut corriger ses propres états et demander oralement ou par message autorisé une correction PJ ; aucune mutation distante forcée. `resource:set`, `hp:set`, `tempHp:set`, `conditions:set` ne sont pas autorisés en Table Libre : ne pas contourner whitelist ou ajouter de champ caché dans statuses. Aucune publication de jet, inventaire ou grimoire privé.
- **Guidé historique** : conserver l'autorité MJ applicable et le contrat existant dont `resource:set` lorsqu'effectivement supporté aux deux extrémités. Vérifier rôles, clés, bornes et autorisations ; accepter/refuser avec résultat visible, jamais mutation de secours silencieuse. Les ressources locales ne deviennent pas toutes publiques. Une extension de contrat exige étude/version/adaptateurs et validation distinctes.
- **Persistance locale obligatoire** : valeurs actuelles/max, ressources personnalisées, grimoire/préparation, corrections et versions de schéma survivent au reload/reconnexion normale ; ne pas réinitialiser à la reconnexion. Sauvegarder la mutation cohérente avant confirmation de réussite ; sur erreur de stockage, signaler et restaurer ou conserver explicitement état non sauvegardé avec moyen de réessai, sans perte silencieuse. Respecter isolation par personnage et session, migrations de sauvegarde et données existantes.
- **Réseau** : après retour en ligne, republier uniquement l'état autorisé avec scope et révision valides ; gérer snapshot périmé, doublons, conflit même révision, perte ACK, changement de salle et socket remplacé. Ne jamais réémettre une correction sous un nouvel ID pour lever une incertitude ni rejouer une transaction obsolète. La politique de rejeu propre au profil reste à auditer ; afficher conflit/incertitude et résoudre explicitement. ACK transport ≠ validation MJ. Tester multi-client et offline.
- **Redémarrage du bus** : A3 demeure une étude ; aucune garantie de restauration des salles, tokens ou données serveur. Préserver l'état local du joueur, signaler la perte de salle et permettre réinvitation/republier l'état public avec autorité correcte. N'introduire aucune persistance des détails privés sur le bus.

Contrôle additionnel sur main du 20/12 : le [bus au 5d725b0b](https://github.com/bryantoualy-del/RPG-Connect/blob/5d725b0b237f46a0641997a937c0d41cc38650c7/rpg-connect-server.js) déclare `collective-2026-12-18-igor` et inclut Igor ; [rpg-table-policy.js](https://github.com/bryantoualy-del/RPG-Connect/blob/5d725b0b237f46a0641997a937c0d41cc38650c7/rpg-table-policy.js) confirme les exclusions ci-dessus. La baseline de ce document reste historique, et aucune vérification du service distant n'a été effectuée. Recette [QA_CHECKLIST](QA_CHECKLIST.md) MRC-05.

## Amendement V1.2 — Spell Resolution & Combat Flow

Appliquer SR-06 à SR-08. Le contrat V1.2 décrit la cible et n’active aucune modification du protocole à lui seul. Voir le [standard V1.2](SPELL_RESOLUTION_V1.2.md).
