# QA_CHECKLIST — « Un combat sans friction »

**Amendement normatif V1.1 — Manual Resource Control (20/12/2026) :** voir la section finale de ce document. La baseline V1.0.1 ci-dessous reste historique ; les exigences MRC approuvées complètent les décisions A1–A6.

**RPG Connect — Ecosystem Standards V1.0.1 — audit du 18 décembre 2026, arbitrages du 18 décembre 2026**

Contrat de recette applicable aux futurs Companion, Encounter et RPG-Connect. Références : [ECOSYSTEM](ECOSYSTEM.md), [PROTOCOL](PROTOCOL.md), [GAME_STANDARDS](GAME_STANDARDS.md), [UI_STANDARDS](UI_STANDARDS.md).

**PASS** = assertion exécutée et satisfaite sur la version citée ; **FAIL** = assertion exécutée et non satisfaite ; **NON TESTÉ** = contrôle non exécuté (y compris documentation lue, métrique proposée, test indisponible). N/A n'est permis que pour une capacité expressément absente du personnage, avec justification. Une suite verte ne prouve pas une conformité globale. Les objectifs chiffrés ci-dessous sont des critères **cibles proposés**, pas des mesures actuelles.

## 1. Références et exécution de la recette

**Critères validés A1–A6 (voir [ECOSYSTEM](ECOSYSTEM.md))** : Table Libre obligatoire en priorité pour les nouveaux Companions, Guidé maintenu et retesté pour les anciens qui le supportent ; migration Igor puis profils actifs. Vérifier la version épinglée des modules et les adaptateurs, sans refonte globale. Les tests de non-régression des sorts/coûts comparent chaque profil à sa propre baseline (y compris les exceptions et le moment du débit), jamais à une règle uniformisée par copie. La réaction est magenta `#E879F9` sur composants nouveaux/migrés ; les divergences historiques sont tracées. La persistance tactique est une étude, non un critère déjà implémenté.

Épingler SHA, mode, profil, navigateur, taille utile, versions Node/WS. Cloner côte à côte (certains tests Encounter lisent les fichiers des Companion via ../NomDuDepot). Ne pas exécuter sur une salle de partie réelle. Les tests réseau doivent utiliser une salle et des invitations de test. Vérifier les fichiers package.json, scripts et préconditions de chaque dépôt.

| Dépôt / version auditée (main) | SHA / source | Commandes de base |
|---|---|---|
| RPG-Connect | [515409b0](https://github.com/bryantoualy-del/RPG-Connect/tree/515409b0c492b6539ea6cec35d857d1228fab81c) | npm ci ; npm test |
| Encounter | [bbbcbcca](https://github.com/bryantoualy-del/Encounter/tree/bbbcbcca116ab5b166b41d45c3697edf920d65e6) | npm ci ; npm test ; npm run test:companions ; npm run test:v13 |
| Kobe | [dafe92bf](https://github.com/bryantoualy-del/Kobe/tree/dafe92bf4826dbd28b9d20ebb153ee2a4eddb5b2) | npm test ; node --test tests/result-focus.test.cjs |
| Samoth | [3aa41911](https://github.com/bryantoualy-del/Samoth/tree/3aa419112ac0eace0f73a8e750f9d73939c3d579) | npm test |
| Brackmard | [6fdb9410](https://github.com/bryantoualy-del/Brackmard/tree/6fdb94104486536bfb01fa95fcc7feb801cf3868) | node --test tests/*.test.cjs |
| Foof | [2745a772](https://github.com/bryantoualy-del/Foof/tree/2745a7724f34f556ca17f461c40afe951d13a105) | npm test |
| Igor | [76441816](https://github.com/bryantoualy-del/Igor/tree/76441816b7e9eb8d875b429d54e4f9b161da27e0) | Recette navigateur/protocole ; tests natifs à ajouter |
| Kentaro | [869dd850](https://github.com/bryantoualy-del/Kentaro/tree/869dd850618ff574de6df0c8feadbf152fd8368e) | node --test tests/*.test.cjs |
| Nans | [968dc616](https://github.com/bryantoualy-del/Nans/tree/968dc616660e2383e4257c1c471acb968c7a1f35) | node --test tests/*.test.cjs |
| Rufus | [0f2ccd16](https://github.com/bryantoualy-del/Rufus/tree/0f2ccd163c25121bd014f1bd40c49f0ce8168adb) | node --test tests/*.test.cjs |
| Zephyr | [59f89b45](https://github.com/bryantoualy-del/Zephyr/tree/59f89b451d8db85677979098ad4ebb8bee9ddd85) | node --test tests/*.test.cjs |
| Wonq | [52f22fb0](https://github.com/bryantoualy-del/Wonq/tree/52f22fb0629e343f03a352720ae5721c5ae0abaf) | Recette navigateur/protocole spécifique |
| Tuskhan / Silas / Pik | [80994c15](https://github.com/bryantoualy-del/Tuskhan/tree/80994c15952717562b65aea205f6d29c0ea605ee) / [f33fd9fd](https://github.com/bryantoualy-del/Silas/tree/f33fd9fd08db4ccb74eb3c692df308064d313aa3) / [4fd9a6cd](https://github.com/bryantoualy-del/Pik/tree/4fd9a6cd53d1efc39d4c4a550170aad85c3a9397) | Contrôles sur capacité effectivement exposée ; ne pas supposer intégration complète |

Sélectionner par mécanique les comparables : Kobe et Samoth (sorts), Brackmard (martial), plus un profil partageant une mécanique spéciale (invocations, formes, charges, munitions). Choisir les tests des deux modes séparément. Si une commande historique exige un environnement (Playwright, serveur local, assets, coffre Obsidian), préparer ces dépendances et relever l'échec de préparation séparément d'un FAIL de l'application.

### Suites d'intégration existantes à réutiliser

- Bus : [rpg-connect-protocol.test.js](https://github.com/bryantoualy-del/RPG-Connect/blob/515409b0c492b6539ea6cec35d857d1228fab81c/rpg-connect-protocol.test.js), [rpg-table-policy.test.js](https://github.com/bryantoualy-del/RPG-Connect/blob/515409b0c492b6539ea6cec35d857d1228fab81c/rpg-table-policy.test.js) avec sockets réels sur loopback.
- Encounter : rpg-connect-mj.test.js, rpg-connect-client.test.js, rpg-connect-bridges.test.js ; autorités rpg-*-authority.test.js ; rpg-multi-target.test.js, rpg-multi-target-ui.test.js, rpg-turn-start.test.js, fight-continuity.test.js, session-reliability.test.js, mj-spell-slots.test.js, rpg-condition-rolls.test.js, encounter-universal-colors.test.js.
- Encounter : scripts E2E déclarés dans package.json notamment test:e2e, test:hybrid, test:hybrid:offline, test:group, test:session:persistence, test:session:long, test:lot4, test:v13:browser, test:v13:lot3:browser, test:v13:lot4:browser, test:result-focus:browser, test:p0:quota. Examiner préconditions dans audit/ avant déclenchement ; vérifier SHA chargés.
- Kobe : tests/core.test.js, tests/combat.test.js, tests/spells.test.js, tests/connect.test.js, tests/turn-progression.test.js, tests/direct-actions.test.js, tests/initiative-roll.test.js, tests/kobe-vfx.test.js, tests/sprite-vfx.test.js ; npm run test:e2e.
- Samoth : tests/metallic-feat.test.cjs, tests/result-focus.test.cjs, npm run test:e2e ; côté Encounter rpg-samoth-automatismes.test.js.
- Foof : tests/moteur.test.js et tests/connect.test.js (sauvegardes, états, économie, relecture locale et tour Table Libre ; couverture réseau large non établie).
- Brackmard, Zephyr, Rufus, Nans, Kentaro : tests/result-focus.test.cjs ; autorités spécifiques d'Encounter ; scripts browser de leurs dépôts/Encounter. Kentaro tests/shared-importer.test.cjs, Rufus tests/rufus-ammo.test.cjs, Nans tests/volto-regression.cjs si concernés.

## 2. Baseline exécutée pendant cet audit documentaire

Sources textuelles et fixtures nécessaires extraites des SHA ci-dessus dans un workspace de test séparé, sans mutation applicative. Node.js v24.24.0 ; dépendances locales conformes aux versions des lockfiles (ws 8.22.0, jsdom 30.1.1 ; playwright 1.58.2 et three 0.186.1 disponibles). Aucun appel à un serveur de production. Les tests utilisent serveur local ou mocks/DOM simulés. Les tests d'Encounter s'appuient sur les snapshots des dépôts frères et leurs fixtures versionnées.

| Suite | Tests PASS | FAIL | Verdict |
|---|---:|---:|---|
| RPG-Connect / npm test | 14 | 0 | PASS — sockets réels locaux et politiques de mode |
| Encounter / npm test | 365 | 1 | FAIL — égalité stricte du module d'effets |
| Encounter / npm run test:companions | 6 | 1 | FAIL — scénario natif Samoth (diagnostic ci-dessous) |
| Encounter / npm run test:v13 | 33 | 0 | PASS |
| Kobe / npm test | 189 | 0 | PASS |
| Kobe / result-focus | 19 | 0 | PASS |
| Samoth / npm test | 25 | 0 | PASS |
| Brackmard / tests/*.test.cjs | 20 | 0 | PASS |
| Foof / npm test | 21 | 0 | PASS |
| Kentaro / tests/*.test.cjs (fixtures ZIP incluses) | 21 | 0 | PASS |
| Nans / tests/*.test.cjs | 18 | 0 | PASS |
| Rufus / tests/*.test.cjs | 22 | 0 | PASS |
| Zephyr / tests/*.test.cjs | 18 | 0 | PASS |
| **Total des suites effectivement lancées** | **771** | **2** | **773 tests, 0 ignoré** |

Ces nombres ne sont ni un taux de couverture du code ni une garantie de fonctionnement sur toutes les tablettes. Ils incluent assertions unitaires, DOM simulés et sockets locaux. Les suites non listées (E2E navigateur complet, navigateur réel du matériel cible, test Nans Volto hors glob, scénarios multi-appareil, Wonq, Tuskhan, Pik, Silas et Pilot20) sont NON TESTÉES dans cette mission. Les images, le shell offline volumineux et l'intégralité des scripts/ressources d'audit ne sont pas inclus dans le corpus d'exécution. Les contrôles visuels, mémoire et temps de réponse restent NON TESTÉS.

### Anomalies de baseline confirmées et limites

| ID | Gravité | Reproduction / observation | Suite attendue |
|---|---|---|---|
| QA-BASE-01 | P2, risque P1 si contrat rompu | Dans Encounter : node --test rpg-samoth-automatismes.test.js ; assertion ligne 25 « All six Companions load the canonical effect client and preserve combat IDs » échoue sur Zephyr. Son rpg-combat-effects-client.js diffère de Samoth, Brackmard, Rufus, Nans et Kentaro (ajustements Arme spirituelle et rafraîchissement du module dédié). Les cinq autres partagent la même empreinte pour ce fichier ; Igor diffère aussi, hors boucle du test. | Ne pas remplacer aveuglément le fichier divergent. Extraire socle et extensions natives, puis tester le contrat et le rendu Arme spirituelle plutôt qu'une simple égalité de fichier. Vérifier les IDs de combat séparément ; l'échec d'égalité interrompt ce test avant le contrôle suivant. |
| QA-BASE-02 | P2, test d'intégration bloquant tant que non adapté | npm run test:companions échoue pour Samoth, rpg-connect-bridges.test.js:54-59 : seconde invocation animateobjects laisse animatedObjects à null. Le test original lance Dragon puis Animation d'objets dans la même boucle synchrone. Samoth/companion.js:142-146 a un verrou asynchrone castInProgress. Diagnostic indépendant dans une **copie temporaire du test**, après attente d'un tour de boucle événementielle après le clic : 1/1 PASS, source inchangée, copie supprimée. | Aligner test sur le flux asynchrone et conserver un test anti-double-clic. La suite originale reste FAIL ; aucune régression d'Animation d'objets sur un vrai appareil n'est démontrée par cet échec isolé. |
| QA-BASE-03 | P0 pour l’intégration Igor, non bloquant pour l’écosystème existant | Audit statique : Igor absent de la liste d'identités du bus et d'Encounter. Test diagnostic hors suite sur bus local au SHA épinglé : hello MJ avec capacités V5, invite igor → error « Personnage inconnu », invite brackmard → invitation réussie. | Diagnostic PASS ; critère d'acceptation Igor connecté FAIL. Valider le mapping des deux côtés et la recette QA-W01 à QA-W12 avant toute déclaration de compatibilité. |

Les diagnostics QA-BASE-02 et QA-BASE-03 ne sont pas ajoutés aux 773 tests des suites originales. Toutes les autres anomalies éventuelles dans les documents sont des risques d'audit statique, à valider avec les scénarios ci-après, et non des FAIL de mesures inexistantes.

## 3. Protocole « Un combat sans friction »

### Préparation et étapes

1. Créer une session locale neuve et sauvegarder le snapshot initial. Références : personnage de même type + version de production précédente. Enregistrer actions, contexte (libre/contrôlé et connexion), état avant/après, characterId, combat/round, ID logique, horodatage, event/ack expurgés de secrets.
2. Préparer A (acteur joueur), B (allié), E1 et E2 (ennemis de même nom, IDs distincts), E3 (ennemi avec résistance ou immunité). Fixture générique : A 50/50 PV + 8 temp, B 12/40, E1 35/35, E2 35/35, E3 35/35. Adapter capacités à la fiche réelle ; ne jamais changer la fiche pour satisfaire la fixture. Seed/injecter les jets via le point d'entrée de test existant, ou saisir le dé physique ; aucun RNG non contrôlé pour une assertion chiffrée.
3. Jouer les scénarios suivants : Combat → sélection → décision éventuelle → résultat et coût → tour suivant. Tester partie compatible Companion connecté en Table Libre puis Guidé pour profils supportés. Faire les mêmes mécaniques hors ligne, si elles existent localement.
4. Capturer l'écran (niveau, PV, CA, économie, cibles et résultat), nombre de taps, stabilité de mise en page, délai de feedback, retour au combat. Tester annulation et cas indisponible ; refaire en injectant coupure/reconnexion et doublons.
5. Contrôler et fermer la session. Réouvrir/restaurer la sauvegarde. Comparer états et journaux, répéter combat de régression. Le test ne doit pas nécessiter de corriger un état manuellement pour atteindre son résultat.

### Budget d'interactions — cible proposée à arbitrer

Un tap utile est une activation volontaire (bouton, cellule de cible, choix nécessaire), pas une animation. Décompter séparément les configurations réellement nécessaires (type, niveau, métamagie, nombre de rayons, dé physique). Une validation supplémentaire répétant un choix déjà explicite est une friction.

| Parcours depuis Combat, capacité disponible | Budget cible / point de fin |
|---|---|
| Attaque mono-cible déjà sélectionnée | ≤ 2 taps joueur : lancer + décision touché/raté seulement si manuelle ; résultat visible sans navigation. Si MJ décide, pas de confirmation joueur du verdict automatique. |
| Attaque mono-cible non sélectionnée | ≤ 3 taps joueur hors choix réellement nécessaire (ouvrir/lancer, choisir cible, décision si manuelle) ; jamais rouvrir le sélecteur après le jet pour la même attaque. |
| Sort multi-cible sur sauvegarde | ≤ N + 2 taps pour N cibles choisies (ouvrir/lancer, N choix, confirmation groupée si nécessaire) ; verdict automatique si disponible ou correction/choix succès-échec distinct par cible. Choix manuels supplémentaires mesurés séparément. Une résolution, une consommation. |
| Sort soutien sur soi | ≤ 1 tap si préconditions satisfaites ; remplacement de concentration peut justifier une confirmation. |
| Soin allié | ≤ 3 taps (lancer, cible, valider montant seulement si saisie nécessaire) ; résultat et PV appliqués distingués. |
| Action/bonus/réaction consommée | Aucune action illégale ; raison lisible sans popup obligatoire. |
| Fin du tour | 1 tap, signal envoyé une seule fois ; confirmation seulement si résolution obligatoire en attente. Aucun bouton « nouveau tour » concurrent avec « fin de tour » ayant le même rôle. |
| Social / jet compétence | Sélection compétence + jet ; physique ou virtuel, avantage/désavantage réglable sans relance implicite ; retour direct. |

Ces plafonds ne sont pas mesurés présentement. En cas d'écart enregistrer avant/après et justifier chaque tap supplémentaire. La cohérence du résultat et des règles prime.

## 4. Matrice minimale par domaine (à exécuter pour chaque version)

### 4.1 Règles, moteurs de jeu et persistance

Les IDs QA-Gxx sont distincts des scénarios Gxx de GAME_STANDARDS ; les deux catalogues se complètent.

| ID | Données et action reproductible | Attendu observable / preuve source |
|---|---|---|
| QA-G01 | Action disponible → lancer action admissible → tenter seconde action ; tenter bonus/réaction selon règles ; fin puis début propre. | Une consommation par action, types indépendants sauf règle documentée ; réinitialisation au bon moment ; UI cohérente. Kobe tests/core.test.js, tests/turn-progression.test.js ; Encounter rpg-turn-start.test.js. |
| QA-G02 | Dernier emplacement/charge ; double-clic dans un même tick ; deux commandes mêmes IDs, puis même ID payload différent. | Premier succès seulement ; pas de compteur négatif ; aucune dépense d'échec. Kobe src/kobe/engine.js:transition, tests/core.test.js ; Samoth companion.js:launchSpell. |
| QA-G03 | Attaque naturel 1, 20 puis 13 + bonus fixe ; avantage et désavantage (dont annulation), crit/miss manuel/auto, dé physique. | Résultat et verdict uniques ; pas d'animation qui reroll ; critique/dégâts conformes à l'édition et aux règles validées. Kobe tests/spells.test.js, tests/initiative-roll.test.js ; Foof tests/moteur.test.js. |
| QA-G04 | Boule de feu fixture : 8d6 = 32 ; E1 échec, E2 succès, E3 résistance (échec), variante immunité. | Pour effet de demi-dégâts normal : 32, 16, 16 ou 0 si immunité ; résultat par cible (IDs distincts) ; un emplacement. Vérifier règles spéciales avant assertion. Kobe tests/spells.test.js ; Encounter rpg-effective-damage.test.js, rpg-multi-target.test.js. |
| QA-G05 | A=50 + 8 temp ; dégât 13 ; rejouer même résultat ; soin 20 puis nouveau soin ; temp 5 puis temp 10 selon choix. | Premier dégât donne A=45/50, temp=0 ; rejeu sans effet ; soin plafonné à 50 ; temp non additifs. Journal distingue brut, mitigé, appliqué. Kobe tests/core.test.js ; Encounter rpg-health-authority.test.js, rpg-health-client.test.js. |
| QA-G06 | Sort en concentration, dégât entièrement absorbé par temp, JdS CON ; succès, échec, remplacement et incapacitation à 0 PV. | Déclenchement non perdu par absorption temp lorsque règle l'exige ; effet lié prend fin, autres conditions intactes ; ressource non dupliquée. Kobe tests/spells.test.js ; Foof tests/moteur.test.js ; Encounter rpg-concentration.test.js. |
| QA-G07 | État jusqu'au prochain tour/fin de tour ; deux effets même libellé mais sources distinctes ; sauvegarde, relecture puis nouvelle expiration. | Expire à la borne exacte, pas sur replay ; source et durée préservées, condition indépendante intacte. Encounter rpg-condition-rolls.test.js, rpg-turn-start.test.js ; Kobe tests/spells.test.js. |
| QA-G08 | A=4/50 ; dégât ≥4 ; sauvegardes mort, stabilisation, soin acteur inconscient, tentative de soin d'un mort. | PV ≥0 ; états/mort/stabilisation cohérents avec règle validée. Pas de résurrection incidentelle ni tour/action illégale après incapacité. Encounter rpg-health-authority.test.js ; Kobe tests/spells.test.js. |
| QA-G09 | Consommer ressources de repos court et long ; effectuer chacun ; undo si prévu ; quota d'écriture simulé. | Restaurer uniquement ressources concernées ; charges/journal attendus, pas de mutation en cas d'échec sauvegarde. Kobe tests/core.test.js, tests/spells.test.js ; Encounter session-reliability.test.js. |
| QA-G10 | Choisir sort sans lancer, changer pour attaque, annuler ciblage et décision ; relancer réellement. | Aucun coût définitif à la seule sélection ; ciblage revient au bon mode ; annulation au point autorisé ; coût final à la phase documentée de cette application. Encounter rpg-connect-bridges.test.js:47-53. |
| QA-G11 | Mécanique particulière Hâte, Protection, Invocation, action supplémentaire, magie chargée ou munitions selon profil réel. | Cas positif/négatif, tours et coût d'action, persistance, compatibilité MJ. Encounter rpg-samoth-automatismes.test.js, rpg-brack-authority.test.js, rpg-zephyr-authority.test.js, rpg-kentaro-authority.test.js, rpg-nans-authority.test.js, rpg-rufus-authority.test.js. |
| QA-G12 | Undo d'une action appliquée suivie d'un événement indépendant puis d'un effet dépendant ; relecture et rejeu. | Restauration sélective autorisée, dépendance bloquante explicite, journal intègre et IDs non réutilisés ; pas de modification extérieure non autorisée. Encounter mj-library-journal.test.js, Kobe tests/core.test.js. |

### 4.2 WebSocket, intégration et non-régression

| ID | Scénario | Attendu (confronter contrat PROTOCOL) |
|---|---|---|
| QA-W01 | Créer salle locale avec MJ, deux clients IDs distincts, invitation individuelle ; essayer invitation absente ou autre identité. | Token et identité valides requis, refus explicite des cas invalides, aucune donnée d'une autre salle. Bus rpg-connect-protocol.test.js. |
| QA-W02 | Joindre second socket du même ID avec invitation valide puis fermer ancien ; joindre client incompatible. | Un seul client actif pour identité ; anciennes connexions ne traitent plus de commandes ; incompatibilité protocole/capacités visible, pas boucle reconnexion illimitée. |
| QA-W03 | Envoyer deux fois même événement/commande, ACK/retard/retry, ordre inversé de révision, changement époque et combat. | Une seule application des effets et coût ; révision ancienne rejetée ; absence de rejeu sur mauvais combat/room ; ACK n'a pas d'effet de jeu à lui seul. Kobe tests/connect.test.js, bus rpg-connect-protocol.test.js, Encounter rpg-health-client.test.js. |
| QA-W04 | Couper joueur avant envoi, après envoi avant ACK, après ACK avant rendu ; recharger/reconnecter ; refaire perte MJ. | Conserver seulement intention durable permise par mode ; état cohérent sans double dépense ; reprise explicite ou décision locale possible. Vérifier heartbeat/replay/queue, notamment retry serveur 1500 ms et ping 30 s dans rpg-connect-server.js:78-79. |
| QA-W05 | Table Libre : joueur perd/gagne PV localement et lance attaque ; MJ envoie hp:set, tempHp:set, conditions:set ; refaire après reconnexion. | Pas mutation forcée ; dés privés et dommages locaux non diffusés par bus conformément à politique ; échanges tactiques seuls ; contrôler whitelist et corrections manuelles admises par contrat. Bus rpg-table-policy.test.js. |
| QA-W06 | Table Libre : MJ active tour A, A clôt tour, coupure, état identique/replay, tour B, puis autre révision tour A. | Signal fin de tour ordonné ; pas restauration réaction utilisée par replay. Bus rpg-table-policy.test.js, Kobe tests/connect.test.js, Foof tests/connect.test.js. |
| QA-W07 | Profil compatible Guidé : attaque E1 en attente, changement sélection E2, MJ confirme E1, dégâts uniques ; décliner réaction, test multi-cible. | Corrélations stables attackId, IDs cibles et combat ; cible verrouillée, décision bon acteur, dégâts/coûts exacts, pas message orphelin. Encounter rpg-connect-mj.test.js, rpg-multi-target.test.js, rpg-reactions-client.test.js. |
| QA-W08 | Deux clients actifs et troisième en retard ; lecture initiative, transition tour, état groupe et reconnexion. | Une identité par participant, ordre initial cohérent, résultat initiative = dé montré ; tour des autres et invocations ne réinitialisent pas A. Kobe tests/initiative-roll.test.js, Encounter rpg-turn-start.test.js. |
| QA-W09 | Transition Table Libre ↔ Guidé avec modeRevision attendu puis obsolète ; refaire après perte MJ. | Conflit révision explicite ; nouvelles règles mode appliquées ; file commandes Table non confirmées purgée lors de perte MJ, queue Guidée préservée selon politique. Bus rpg-table-policy.test.js. |
| QA-W10 | Redémarrer complètement serveur, pas seulement socket ; ouvrir app hors ligne ; comparer salles/invitations. | Ne pas promettre restauration non prévue par serveur ; erreur visible, action locale permise si compatible. Aucune réutilisation ancienne commande dans nouvelle salle. Tester restauration durable séparément si l'étude A3 est approuvée ; jusque-là aucun PASS de restauration après redémarrage. L'étude doit inclure projection minimale, absence de données privées, conflits de révision, isolation et absence de rejeu des commandes obsolètes. |
| QA-W11 | Groupes, corrections, soins et activité : cacher ressources/notes/lancers privés ; publier activité reconnue ; contrôler reconnexion. | Seulement données publiques nécessaires ; pas de boucle écho ni double journal ; état joueur/MJ conforme responsabilités. Bus rpg-table-policy.test.js, rpg-connect-protocol.test.js ; Kobe tests/connect.test.js. |
| QA-W12 | Corrompre sauvegarde JSON, refuser écriture, vider stockage simulé, importer ZIP valide puis invalide ; restaurer. | Pas de perte silencieuse ni écrasement contenu existant ; message erreur, valeurs restaurées ou état stable précédent. Encounter session-reliability.test.js, Kentaro tests/shared-importer.test.cjs, Kobe tests/core.test.js. |

### 4.3 UI/UX et non-régression graphique

- [ ] **QA-U01** : orientation paysage iPad Air 5, simulation 1180×820 CSS px + appareil réel ; Samsung S7 FE paysage (résolution matérielle ≠ viewport CSS, relever innerWidth/innerHeight et visualViewport). Zone réduite par barre navigateur et safe areas ; aucune exigence de refonte mobile d'Encounter.
- [ ] **QA-U02** : PV/CA, action/bonus/réaction, statut tour (disponible, consommé, bloqué, en attente) et connexion lisibles en combat. Couleurs sémantiques exactes de UI_STANDARDS (réaction `#E879F9` pour composants nouveaux/migrés) et texte/forme distinctifs ; DA ne doit jamais inverser significations.
- [ ] **QA-U03** : Combat, grimoire et social : ouverture immédiate et retour sans perte d'état ; action principale accessible sans scrolling global involontaire ; scroller uniquement la liste d'inventaire/sorts. Tester sort de bas de liste et compétence longue.
- [ ] **QA-U04** : Cible unique, multi-cible, même nom, passage sort de zone à attaque ; action interdite, annulation et retour ; boutons verdict non ambigus. Mesurer budgets §3.
- [ ] **QA-U05** : Jet manuel et virtuel, d20 avec bonus, avantage/désavantage, critique, résultats par cible, dégâts annoncés/potentiels/confirmés et soins ; message compatible avec format commun, pas confirmation redondante. companion-result-card.js, tests result-focus.test.cjs.
- [ ] **QA-U06** : Pictos sorts partagés reconnaissables ; spécifiques propres à DA ; contrastes suffisants sous FX sans obscurcir zones décision. Comparer clichés de référence.
- [ ] **QA-U07** : Afficher hors connexion, reconnexion, mode Table Libre, refus MJ et correction en attente. Aucun écran mort si déconnexion ; actions autorisées localement disponibles.
- [ ] **QA-U08** : Tous états d'un composant (normal, actif, sélectionné, disabled, erreur, pending, résultat) ; contrôler chevauchements, clipping, texte tronqué, safe area, bouton de fermeture, focus et lecteurs d'écran si applicables. Cible proposée : 44×44 CSS px pour contrôle primaire, contraste texte ordinaire ≥4,5:1 ; exception documentée et test gestuel.
- [ ] **QA-U09** : FX activation réelle : moment d'apparition conforme résultat, une animation, pas input intercepté par effet, cleanup après changement vue/annulation ; tester prefers-reduced-motion ; si WebGL indisponible, feedback informatif conservé. Kobe tests/kobe-vfx.test.js, tests/sprite-vfx.test.js ; référence visuelle sur appareil.
- [ ] **QA-U10** : Profils personnalisés : comparer socle et DA séparément (Brack et Igor martial ; Kobe/Samoth/Foof lanceurs ; autres mécaniques spécifiques). Éviter copie aveugle des icônes de classe.

### 4.4 Performance — instrumentation et budgets cibles

Budget proposé, à mesurer **sur chacun des deux appareils physiques**, en plus de la simulation. Utiliser Performance Recorder / performance.mark et PerformanceObserver si supportés ; sinon enregistrement d'écran + horodatages logs. Renseigner médiane, p95, max et N. 30 interactions par parcours ; 10 à froid ; 3 combats d'au moins 20 tours dont un avec 6 clients distincts, et coupure/reconnexion.

| ID | Mesure | Cible V1 proposée et méthode |
|---|---|---|
| QA-P01 | Tap → état perceptible | p95 ≤ 100 ms local (hors attente décision humaine/WS), depuis interaction jusqu'au premier feedback peint. |
| QA-P02 | Réponse réseau LAN | p95 ≤ 500 ms intention/ACK sur réseau fiable, distinguer RTT, application et rendu. |
| QA-P03 | Récupération réseau | Après socket rétablie, état cohérent visible ≤ 3 s sur LAN sans nouveau conflit (cible, non SLA existant). Journal IDs/acks ; couper 5 s, 30 s et recharger. |
| QA-P04 | FX et animation | Cible 60 fps, p95 durée frames ≤ 33 ms ; aucune longue tâche >100 ms retardant décision. Comparer FX désactivés et onglet masqué/revenu. |
| QA-P05 | Croissance CPU/mémoire | Après 30 cycles combat/grimoire/social + 30 FX, revenir idle ; relever heap si API disponible, nombre éléments/canvas DOM, timers/listeners actifs ; pas croissance monotone d'instances, ni handlers multipliés, ni animation hors écran ; budget mémoire à arbitrer. |
| QA-P06 | Persistance/volume | 100 événements dont rafale et 1 000 entrées journal de test ; relecture/undo/reconnexion, quota simulé ; pas perte, doublon ni blocage durable. Comparer avant/après et logger temps stockage. |
| QA-P07 | Chargement/offline | Mesurer premier affichage interactif à froid/chaud et offline après 1er chargement ; cible ≤ 2 s à chaud ; offline préchargé doit permettre accès au combat local si app conçue pour cela. |

Toute chute importante par rapport à la référence doit être expliquée (même budget respecté). Pas d'exécution des scripts de production ni envoi de logs avec invitations/token. En cas lag isoler calcul, re-rendu, animation, stockage, transport. L'existence d'un setInterval (p.ex. rpg-combat-effects-client.js) est une piste de profilage, non un diagnostic de lag.

## 5. Classes d'anomalies, preuve et conditions de publication

| Niveau | Définition opérationnelle | Exemple / décision |
|---|---|---|
| P0 bloquant | Intégration/jeu de base impossible, corruption/perte durable d'état, fuite données privées, boucle irréversible ou mauvaise salle ciblée. | Mauvais acteur modifié, sauvegarde écrasée ; bloque publication. |
| P1 majeur | Mécanique incorrecte, contrat rompu, double dépense/dégât, défaut de tour, friction majeure sur parcours courant, interface principale inopérante. | Retour réseau applique deux fois un dégât, économie réinitialisée hors tour ; bloque publication. |
| P2 moyen | Flux alternatif dégradé, incohérence perceptible, dette de test/performance avec contournement sûr, sans erreur des résultats principaux établie. | Confirmation superflue, variante module non couverte ; corriger ou accepter explicitement. |
| P3 mineur | Cosmétique sans effet fonctionnel ou gêne légère. | Alignement bordure ; reporter avec propriétaire. |

Format obligatoire pour chaque ticket :

    QA-ID :
    SHA / dépôt / fichier et ligne :
    Mode : Table Libre / Guidé ; connexion : offline / online
    Appareil + OS + navigateur / viewport :
    Capacité / état initial / IDs anonymisés :
    Étapes exactes :
    Résultat et traces attendus :
    Résultat et traces observés :
    Verdict PASS / FAIL / NON TESTÉ :
    Sévérité / impact / hypothèse distincte :
    Correction proposée / propriétaire / retest :

### Critères d'acceptation d'un nouveau Companion

- [ ] Fiche réelle et règles (édition, exceptions, règles maison) validées et versionnées. Matrice capacités/coûts/jets/cibles/conditions/repos et tests QA-G01–QA-G12 selon capacités.
- [ ] Contrat réseau comparé émetteur/récepteur avec RPG-Connect et Encounter, support des modes explicitement annoncé (Table Libre prioritaire et Guidé retesté sur profils existants compatibles). Suites QA-W01–QA-W12 correspondantes et preuves, ID stable et isolation des salles. Fonctionnalité non supportée désactivée/annoncée honnêtement, sans fallback silencieux.
- [ ] Composants communs versionnés réutilisés, extensions propres au personnage identifiées, format résultat et économie conformes ; préserver les variantes natives et le moment de consommation selon A4. Vérification avec références appropriées.
- [ ] Toutes suites unitaires/réseau pertinentes passent ; retest de non-régression des références ; pas de FAIL inexpliqué (incluant baseline existante) ; si dette P2/P3 connue, documenter risque et arbitrer.
- [ ] QA-U01–QA-U10 et budget clics vérifiés en simulateur et appareil réel ; performance QA-P01–QA-P07 relevée sur surface cible. Mesure non disponible signalée, jamais PASS ; pas de conformité « premium » sur capture seule.
- [ ] Zéro P0/P1 ouvert ou régression du périmètre ; P2/P3 acceptés explicitement avec échéance.
- [ ] Examiner diff et SHA, vérifier aucun secret, protocole volontairement changé seulement si approuvé, assets disponibles et originaux/autorisés. Refaire recette après dernier changement. Conserver plan de retour arrière vers SHA précédent et sauvegarde données.
- [ ] Publication autorisée : vérifier page déployée et version servie (URL réelle, accueil, Combat, cache et reconnexion), sur salle recette. Ne pas confondre succès commit GitHub et succès déploiement.

### Validation de la mission documentaire V1.0

Pour un changement exclusivement documentaire, exiger cinq fichiers dans RPG-Connect/docs/, liens croisés et sources épinglées ; recommandations distinguées du code observé ; éléments réseau cohérents dans les deux sens ; exceptions de profil signalées ; revue QA indépendante. Le diff du commit ne doit contenir aucun fichier de code, asset, workflow ni contrat exécuté. Les FAIL de la baseline ne doivent pas être corrigés dans cette mission ni masqués : ils créent un backlog de convergence ; une livraison de documentation ne constitue pas un feu vert de livraison applicative.

**Revue indépendante du référentiel V1.0 (18/12/2026) — PASS documentaire avec réserves applicatives.** Le QA Engineer, distinct des rédacteurs Software/UI/Game, a contrôlé les cinq documents : 93 liens vers versions/chemins GitHub recoupés avec les manifestes, 41/41 commandes et 19 enveloppes confrontées au serveur, variantes de blobs recalculées, codes couleurs et fonctions martiales comparés aux sources, sens des booléens et cohérence des tests d'acceptation. Les deux FAIL des suites originales et le rejet Igor restent visibles ; ce PASS est un avis de publication **documentaire**, pas une certification du système. La couverture des payloads générés dynamiquement, le rendu tablette physique, la performance et le service distant demeurent NON TESTÉS. Aucun écart documentaire bloquant identifié après revue.

**Révision v1.0.1 — arbitrages :** les résultats de la baseline du 18/12/2026 demeurent inchangés ; aucune nouvelle exécution des suites applicatives n'est revendiquée pour cette révision exclusivement documentaire.

---

## Amendement normatif V1.1 — MRC-05 · gate de conformité

Exécuter pour chaque nouveau Companion ou migration la matrice exhaustive (pas seulement un échantillon de ressources). Pour chaque ressource de la fiche et du moteur, consigner ID/type, mode, valeur/max, autorité, contrôle rapide/avancé, tests applicables, attendu/observé, preuve, verdict, SHA et appareil. N/A justifié uniquement si capacité absente. La conformité MRC exige tous les tests critiques applicables PASS ; FAIL ou NON TESTÉ critique bloque la déclaration de conformité. Une ressource applicable non modifiable est P1 (P0 si corruption ou impossibilité de jouer).

| ID QA | Exécution obligatoire | Attendu |
|---|---|---|
| QA-MRC-01 (MRC-01) | Pour chaque compteur, +/−, saisie, 0/max, invalide, max modifié, ressource spécifique ; état, CA, concentration et réactivation action/bonus/réaction | Valeur correcte, bornes/exception documentées, mutation inverse possible ; aucun reset de tour, coût annexe ou dégât fictif |
| QA-MRC-02 (MRC-02) | Pour chaque niveau/pool : consommer/récupérer manuellement ; lancer normal, annuler, repos, slot épuisé ; ajouter/éditer/retirer/préparer sort selon classe ; sort actif/conflit, données incomplètes | Aucune dépense lors de l'édition ; un seul débit au lancer, règles natives, grimoire persistant ; conflit explicite et pas de lancement fictif |
| QA-MRC-03 (MRC-03) | Tablette paysage réelle et simulation : correction rapide, tap aux bornes, touche rapide répétée, édition avancée, annulation/navigation | Accessible sans quitter combat pour valeur courante ; feedback, contraste, cibles tactiles, pas de clipping/confirmation superflue, magenta réaction |
| QA-MRC-04a (MRC-04) | Mode autonome, reload, coupure, reconnexion, échec stockage/quota, migration sauvegarde | Valeurs/max/grimoire conservés ou erreur explicite ; aucun reset silencieux ni perte de données |
| QA-MRC-04b (MRC-04) | Table Libre : inspecter trafic et rendu Encounter, corrections tactiques autorisées, slots/grimoire privés, commandes forcées interdites ; Guidé si supporté | Projection correcte ; pas de fuite ni contournement de whitelist ; autorité respectée |
| QA-MRC-04c (MRC-04) | Doubles taps intentionnels vs retransmission, ACK perdu, snapshot périmé, conflit, socket remplacé, autre salle, redémarrage bus | Pas de double mutation/écho ni écrasement silencieux ; correction/republication cohérente, réinvitation si nécessaire ; pas de promesse de persistance serveur |
| QA-MRC-05 (MRC-05) | Rejouer parcours de combat, repos, multi-cible, annulation, réaction, concentration, règles spécifiques et synchronisation avant/après | Aucune régression ; comparer la baseline propre au profil (A4), preuves réseau et captures sur appareil |

Vérifier [GAME_STANDARDS](GAME_STANDARDS.md) MRC-01/02, [UI_STANDARDS](UI_STANDARDS.md) MRC-03, [PROTOCOL](PROTOCOL.md) MRC-04. Reporter les écarts et prioriser Igor puis actifs. Ajouter cette gate aux critères d'acceptation précédents, sans supprimer une ancienne recette. **Résultats V1.1 documentaire :** aucun test applicatif MRC exécuté, tous NON TESTÉS ; les résultats historiques précédents restent attachés à leurs SHA. Aucun déploiement ni modification applicative n'est autorisé par cette révision.

## Amendement V1.2 — Spell Resolution & Combat Flow

Exécuter la recette SR-01 à SR-08 par profil. Documenter PASS, FAIL et NON TESTÉ avec SHA, mode, appareil et preuves. Voir le [standard V1.2](SPELL_RESOLUTION_V1.2.md).
