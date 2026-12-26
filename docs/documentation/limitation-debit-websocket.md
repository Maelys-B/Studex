# Limitation de débit des messages WebSocket

## Ce que ça fait

Chaque connexion WebSocket a son propre compteur de messages, sur une fenêtre fixe de 10 secondes. Le compteur compte tous les messages reçus, y compris `AUTH` et ceux qui seraient invalides.

| Messages dans la fenêtre | Réaction du serveur |
| --- | --- |
| 1 à 30 | le message est traité normalement |
| 31 | le message est ignoré et le serveur envoie une seule erreur `RATE_LIMITED` |
| 32 à 90 | le message est ignoré, sans réponse |
| 91 et plus | la connexion est fermée avec le code WebSocket 1008 |

Au bout de 10 secondes, le compteur repart à zéro. Un joueur normal envoie environ un message par tour de combat : il reste très loin de la limite.

## Sanctions par compte

La limite ci-dessus protège le serveur, mais elle est par connexion : un script qui se reconnecte repart à zéro. Chaque fois qu'un joueur **connecté** atteint le 31ᵉ message (le moment où `RATE_LIMITED` est envoyé), c'est une infraction attachée à son compte, comptée dans Redis.

| Infraction (sur 7 jours) | Conséquence |
| --- | --- |
| 1ʳᵉ | impossible de lancer un combat pendant 30 secondes |
| 2ᵉ | impossible de lancer un combat pendant 1 minute |
| 3ᵉ et suivantes | impossible de lancer un combat jusqu'à minuit, heure de Paris |

- **Seuls `JOIN_QUEUE` et `PLAY_BOT` sont bloqués.** `ACTION`, `FORFEIT` et `SET_LINEUP` restent permis : un joueur sanctionné en plein combat doit pouvoir finir sa partie, sinon il perdrait au chrono.
- **Remise à zéro chaque semaine** : le compteur expire 7 jours après la première infraction du cycle. Une récidive une semaine plus tard repart à 30 secondes.
- **Le joueur est prévenu au moment de lancer** : le serveur répond `ACTION_BLOCKED` avec le temps restant (« Tu pourras relancer un combat dans 30 s »), affiché dans le même pop-up rouge.
- **Pas de bannissement automatique.** Une machine qui bannit sans humain finirait par punir un joueur à tort (bug du front, jeton volé), et il n'existe encore aucun outil pour débannir. La décision revient à la modération.
- Les sockets pas encore authentifiés ne sont pas sanctionnés : il n'y a pas de compte à qui attribuer l'infraction.

## Pourquoi c'est fait ainsi

- **Contrôle avant la file** : le contrôle est dans `socket.on('message')`, avant `queue = queue.then(...)`. Sinon, tous les messages d'un flood seraient déjà empilés quand on les refuserait.
- **Une seule erreur** : répondre à chaque message en trop reviendrait à amplifier l'attaque. Le serveur répond une fois, puis se tait, puis coupe.
- **Règle pure** : `RateLimiter` ne connaît ni `ws` ni l'horloge (l'heure est passée à `check`). Il se teste sans réseau.
- **Par connexion et non par joueur** : le compteur protège aussi les sockets qui ne sont pas encore authentifiés. Un joueur qui se reconnecte repart à zéro, mais une connexion coûte une authentification et le délai de 5 secondes avant `AUTH` existe déjà.
- **Redis pour les compteurs** : la durée de vie d'une clé donne la remise à zéro hebdomadaire sans tâche planifiée, et les clés survivent à un redémarrage du serveur (seules `presence:online` et la liste des combats en cours sont vidées au démarrage). Clés : `abuse:strikes:<id>` (compteur, 7 jours) et `abuse:block:<id>` (blocage en cours, dure autant que la sanction).
- **Minuit à l'heure de Paris** : les joueurs sont en France. Les jours de changement d'heure, le blocage peut se tromper d'une heure.
- **Si Redis ne répond pas**, le blocage n'est pas vérifié (erreur loguée) : une panne de Redis ne doit pas empêcher tout le monde de jouer.
- **Fenêtre fixe** : plus simple qu'un seau à jetons. Elle laisse passer jusqu'à 2 fois la limite à cheval sur deux fenêtres, ce qui reste acceptable ici.

## Fichiers concernés

- `server/src/realtime/rateLimiter.ts` : la règle (`allow`, `warn`, `drop`, `close`).
- `server/src/realtime/rateLimiter.test.ts` : tests de la règle.
- `server/src/realtime/socketServer.ts` : constantes `RATE_LIMIT` et `RATE_WINDOW_MS`, un `RateLimiter` par connexion.
- `server/src/realtime/socketServer.test.ts` : test du flood avec un vrai serveur.
- `server/src/shared/protocol.ts` : codes d'erreur `RATE_LIMITED` et `ACTION_BLOCKED`.
- `server/src/services/abusePenaltyLogic.ts` (+ test) : durée de chaque sanction, minuit à Paris, texte de l'attente.
- `server/src/services/abuse.service.ts` : enregistre une infraction et applique le blocage.
- `server/src/repositories/abuseState.repository.ts` : compteurs et blocages dans Redis.
- `server/src/realtime/messageHandler.ts` : refuse `JOIN_QUEUE` et `PLAY_BOT` pendant un blocage.
- `src/features/battle/services/toastErrors.ts` : liste des codes d'erreur affichés dans le pop-up.

## Ce qui a changé

- Nouveau code d'erreur `RATE_LIMITED` dans le protocole, avec le message « Attention : trop de messages, ralentis ».
- Côté front, le reducer de combat range toute erreur dans `state.error`. `RateLimitToast` (monté dans `BattleProvider`, donc visible à tout moment du combat) affiche ce message dans un pop-up rouge qui disparaît après 4 secondes. `BattlePage` n'affiche plus ce code en texte simple, pour ne pas le dire deux fois.
- Après une coupure (code 1008), `battleSocket` se reconnecte seul au bout de 1 s, comme pour toute coupure sauf `replaced` et `unauthorized`.
- Quand le serveur ferme une connexion, les messages déjà acceptés mais encore en file ne sont pas traités (le socket n'est plus ouvert).

## Points ouverts

- Pas de limitation sur l'API HTTP (`express-rate-limit` demanderait une nouvelle dépendance, à valider).
- Le compteur est en mémoire, par serveur : avec plusieurs serveurs, il restera par connexion, donc sans changement.
- Le front ne s'arrête pas de se reconnecter après une coupure pour flood : un front qui enverrait en boucle par erreur reviendrait chaque seconde. Il faudrait un statut dédié dans `SocketStatus` si le cas se présente.
