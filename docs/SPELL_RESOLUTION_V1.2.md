# RPG Connect Ecosystem Standards V1.2 — Spell Resolution & Combat Flow

Le Companion calcule ce que produit le personnage. Encounter détermine ce que subissent les cibles. Le standard complète les décisions A1–A6 et MRC-01 à MRC-05. Les contrats du mode Guidé restent applicables aux anciens clients.

## Règles d’acceptation

| ID | Exigence |
|---|---|
| SR-01 | Table Libre locale ou connectée. Un lancement principal, aucun nombre de cibles de zone ni verdict JdS ou d’attaque requis, aucun aller-retour bloquant avec le MJ. Les choix requis par le sort restent disponibles au moment prévu par la règle. |
| SR-02 | Sauvegarde. Calculer chaque jet partagé ou individuel selon la mécanique. Présenter DD, caractéristique, dégâts par type et conséquences distinctes en cas d’échec et de réussite. Appliquer la règle native, y compris moitié arrondie à l’inférieur, zéro ou effets particuliers. Les deux résultats sont informatifs. |
| SR-03 | Attaque. Afficher chaque attaque ou projectile, dés, total, modificateurs, avantage/désavantage, critique éventuel et dégâts potentiels dans une carte. Préserver les déclarations et décisions requises avant ou entre les jets. |
| SR-04 | Résolution automatique. Afficher montant, réserve, durée, restrictions et effets. Préserver répartition, choix du bénéficiaire, consentement et préconditions propres au sort. Pour Sommeil, présenter la réserve et la procédure, puis laisser Encounter comparer aux PV et immunités des cibles. |
| SR-05 | Une séquence FX puis une carte, aucune fuite de résultat derrière le FX, aucun défilement pour un cas standard à 1180 × 820, retour rapide au cockpit. Le mode mouvements réduits garde le même ordre de présentation. Préserver la DA de chaque personnage. |
| SR-06 | Une transaction locale pour coût, économie d’action et concentration. Préserver métamagie, relances, niveau d’emplacement, affinités, charges, invocations, effets persistants et corrections MRC. Un nouvel envoi réutilise le résultat déjà calculé et son identifiant. |
| SR-07 | Le bus transporte l’intention. Encounter sélectionne les cibles, résout CA/JdS et défenses, puis applique chaque effet au plus une fois. Le Companion reste jouable hors ligne. Un ACK de transport confirme uniquement la livraison. |
| SR-08 | Corriger ou annuler une incantation par son identifiant et sa révision. Si un effet a déjà été appliqué, demander une correction explicite dans Encounter et tracer la compensation. Une annulation ancienne ne restaure jamais une ressource entre-temps modifiée sans contrôle de conflit. |

Un sort de zone ordinaire doit demander le même nombre de gestes pour une cible et pour dix. Une déclaration de zone ou une répartition imposée par la mécanique peut se faire oralement ou par les moyens tactiques disponibles. Une confirmation de remplacement de concentration, un choix légal de métamagie ou une relance restent des décisions de jeu.

## Contrat cible

Le flux d’incantation requiert une capacité annoncée par le bus et Encounter avant émission. Réutiliser l’enveloppe événementielle existante après introduction explicite dans la politique Table Libre. En absence de capacité, rendre la carte locale et indiquer la transmission indisponible. Le protocole historique reste la référence pour les clients anciens.

| Donnée | Contrat cible |
|---|---|
| Identité | Version du schéma, salle et combat, personnage authentifié, identifiant stable d’incantation et révision. |
| Sort | Identifiant stable, libellé et niveau effectivement lancé. |
| Attaques | Identifiant de chaque attaque, jet naturel, dés, bonus, total et critique, composantes potentielles par type. |
| Sauvegarde | Caractéristique, DD, portée et mode de jets, composantes sur échec et réussite, conditions propres à chaque issue. |
| Automatique | Montant, réserve ou effet, allocation et limites réelles. |
| Effets | États, durées et déclencheurs. Instance de concentration si applicable. |

Le bus valide et borne le schéma, associe l’auteur à la connexion et conserve l’événement dans le périmètre de la salle. Encounter maintient un registre d’application par incantation, révision, cible et effet ou projectile. Une nouvelle livraison du même événement ne relance aucun dé et ne recrée aucun effet. La carte et l’événement proviennent du même résultat calculé. Aucun inventaire privé, emplacement restant ou grimoire complet n’est transmis.

Une coupure avec ACK incertain conserve le même identifiant dans la même salle et le même combat. Un changement de combat ou d’epoch requiert une action explicite avant tout renvoi. Aucune garantie de reprise après redémarrage du bus tant que A3 reste à l’étude.

## Recette bloquante

| Groupe | Cas attendus |
|---|---|
| Règles | Zone, monocible, multicible dirigé, moitié impaire, réussite à zéro, effet conditionnel, attaques multiples, 1 et 20 naturels, avantage/désavantage, soin, buff et réserve. |
| Ressources | Surincantation, métamagie et relance, charges d’objet, économie d’action, concentration, invocation persistante et contrôles MRC. Double clic, annulation et correction en conflit. |
| Connectivité | Offline complet, livraison à Encounter, vieux bus et ancien Companion Guidé, ACK perdu, socket remplacé, reconnexion, replay, changement de combat. Vérifier les compteurs d’application et de consommation. |
| Visuel | iPad Air paysage 1180 × 820 et Safari installé. Une carte, textes lisibles, cible tactile, aucun résultat pendant le FX, aucun scroll standard et retour rapide au cockpit. |
| Preuve | SHA, cas, mode, matériel ou navigateur, attendu, observé et statut PASS / FAIL / NON TESTÉ. Une revue source seule ne valide pas les flux graphiques et réseau. |

Voir [le diagnostic et l’audit martial](V1.2_DIAGNOSTIC.md).
