# Redis : combats en cours et présence

## Ce que ça fait

Redis est une base de données en mémoire, lancée par `docker compose` à côté de MySQL. Le serveur s'y connecte au démarrage (`server/src/lib/redis.ts`) avec l'adresse de `REDIS_URL`. MySQL garde les données durables (comptes, cartes, `battles`) ; Redis garde deux états qui changent sans arrêt.

| Clé | Type Redis | Contenu |
| --- | --- | --- |
| `battles:active` | hash | un combat en cours par entrée : id du combat → JSON (joueurs ou bot, `ranked`, graine, heure de début) |
| `presence:online` | set | les ids des joueurs connectés en WebSocket |

### Combats coupés par un redémarrage du serveur

1. À la création d'une salle, `RoomManager` appelle `onStart` : le combat est ajouté à `battles:active`.
2. À la fin normale du combat, il est enregistré dans `battles` comme avant, puis retiré de Redis.
3. Au démarrage du serveur, avant d'accepter des connexions, `closeInterruptedBattles` lit ce qui reste dans `battles:active` : ce sont les combats coupés. Chacun est enregistré dans `battles` en **nul**, avec `normal_finish = false`, `turns = 0` et un journal vide, puis la clé est vidée.

Un nul ne change pas le MMR. Il ne comptera pas non plus dans le plafond quotidien de combats récompensés (phase 8, qui filtrera `normal_finish = true`).

Un joueur qui se déconnecte seul garde la règle habituelle : 60 s pour revenir, sinon forfait. Un forfait entre deux joueurs est une fin normale (`normal_finish = true`). Un forfait contre un bot, abandon ou déconnexion, est enregistré avec `normal_finish = false` : il ne doit pas compter dans les statistiques (`battleRecordLogic.ts`).

### Présence

- Connexion WebSocket : le joueur est ajouté à `presence:online`. Déconnexion : il en est retiré. Un deuxième onglet remplace le premier sans retirer le joueur.
- `GET /api/friends` renvoie `online` pour chaque ami. La page Amis affiche « En ligne » à côté du nom, au chargement de la page (pas de mise à jour en direct).
- Au démarrage du serveur, la clé est vidée : tout le monde est hors ligne jusqu'à sa reconnexion automatique.

Seuls les amis acceptés voient la présence. Un joueur bloqué ne la voit jamais, puisqu'un blocage retire l'amitié (voir `blocage.md`).

### Ce qui n'est pas dans Redis

La file de matchmaking reste en mémoire (`MatchQueue`, voir `matchmaking.md`). Le nombre de joueurs en recherche affiché pendant l'attente est calculé sur cette file.

## Pourquoi c'est fait ainsi

**Un nul plutôt qu'une reprise du combat.** Garder l'état complet de chaque salle aurait permis de reprendre le combat après le redémarrage, mais c'est beaucoup plus de travail et un joueur qui ne revient pas perdrait par forfait à cause d'une panne qui n'est pas de sa faute. Avec le nul, personne n'est puni et Redis ne garde que le minimum exigé par `battles`.

**Une colonne `normal_finish`** plutôt que de deviner un combat coupé à son journal vide : la phase 8 doit séparer ces nuls des égalités après 30 tours, et un indice implicite casserait au premier autre cas de journal vide.

**Un hash pour les combats, un set pour la présence.** Un hash se lit en une commande (`hVals`) au démarrage, au lieu de parcourir toutes les clés de Redis. Un set répond pour toute une liste d'amis en une commande (`smIsMember`).

**Présence réservée aux amis acceptés.** Montrer à tous qui est en ligne aiderait à repérer un joueur (règles 1 et 8 de la section 5 de `CLAUDE.md`).

**La file reste en mémoire.** Un joueur en file n'existe que tant que son WebSocket est ouvert : la file mise dans Redis aurait dû être vidée au démarrage, soit le comportement actuel, au prix d'une réécriture asynchrone de `MatchQueue`. Redis n'y servira qu'avec plusieurs serveurs, et il faudra alors un verrou.

**Redis en panne ne bloque pas le jeu.** L'écriture de la présence et du suivi d'un combat est lancée sans attendre et ses erreurs sont seulement journalisées. Seul le démarrage exige Redis : le serveur attend la connexion avant `app.listen`, et node-redis se reconnecte seul ensuite.

**AOF activé** (`--appendonly yes`) avec un volume `redis-data` : la liste des combats en cours survit à un redémarrage de Redis lui-même, avec au pire une seconde perdue.

## Fichiers concernés

- `docker-compose.yaml` : service `redis` (port limité à `127.0.0.1`, healthcheck, volume), `REDIS_URL` du service `server`.
- `server/.env.example` : `REDIS_URL` pour lancer l'API hors Docker.
- `server/src/lib/redis.ts` : le client, arrêt au démarrage si `REDIS_URL` manque.
- `server/src/services/battle/interruptedBattleLogic.ts` : logique pure (entrée Redis ↔ combat, combat coupé → nul), avec `interruptedBattleLogic.test.ts`.
- `server/src/repositories/activeBattle.repository.ts` et `presence.repository.ts` : les requêtes Redis.
- `server/src/services/battle/battle.service.ts` : `trackBattle`, `untrackBattle`, `closeInterruptedBattles`.
- `server/src/services/social/presence.service.ts`, `presenceLogic.ts` (avec `presenceLogic.test.ts`) et `friend.service.ts` (`listFriends`).
- `server/src/battle/roomManager.ts` : paramètre `onStart`.
- `server/src/index.ts` : connexion, nettoyage au démarrage, branchements.
- `server/prisma/migrations/20261223163322_add_battle_normal_finish/` : colonne `battles.normal_finish`.
- `src/features/friends/` : champ `online` et affichage « En ligne ».

Pour regarder dans Redis en dev :

```bash
docker compose exec redis redis-cli hgetall battles:active
docker compose exec redis redis-cli smembers presence:online
```

## Ce qui a changé

- Avant, un redémarrage du serveur faisait disparaître les combats en cours sans aucune trace dans `battles`.
- `battles` a une nouvelle colonne `normal_finish` (`true` par défaut, y compris pour les combats déjà en base).
- Après la fusion, chaque membre doit ajouter `REDIS_URL=redis://localhost:6379` à son `server/.env`, lancer `npm install` dans `server/` et appliquer la migration (`npm run db:deploy`, ou reconstruire le conteneur serveur).

## Points ouverts

- **Un seul serveur.** Les deux clés sont vidées ou traitées au démarrage : avec plusieurs serveurs, un serveur qui redémarre fermerait les combats et effacerait la présence des autres. À revoir avec la file dans Redis (infra 3, voir `../BACKLOG.md`).
- **Présence sans mise à jour en direct** : un message WebSocket aux amis à chaque connexion ou déconnexion pourra venir plus tard.
- **Pas de mot de passe Redis en dev** (port limité à la machine). En production (infra 2) : `requirepass` dans `REDIS_URL` et port non exposé.
