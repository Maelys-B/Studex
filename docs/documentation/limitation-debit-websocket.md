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

## Pourquoi c'est fait ainsi

- **Contrôle avant la file** : le contrôle est dans `socket.on('message')`, avant `queue = queue.then(...)`. Sinon, tous les messages d'un flood seraient déjà empilés quand on les refuserait.
- **Une seule erreur** : répondre à chaque message en trop reviendrait à amplifier l'attaque. Le serveur répond une fois, puis se tait, puis coupe.
- **Règle pure** : `RateLimiter` ne connaît ni `ws` ni l'horloge (l'heure est passée à `check`). Il se teste sans réseau.
- **Par connexion et non par joueur** : le compteur protège aussi les sockets qui ne sont pas encore authentifiés. Un joueur qui se reconnecte repart à zéro, mais une connexion coûte une authentification et le délai de 5 secondes avant `AUTH` existe déjà.
- **Fenêtre fixe** : plus simple qu'un seau à jetons. Elle laisse passer jusqu'à 2 fois la limite à cheval sur deux fenêtres, ce qui reste acceptable ici.

## Fichiers concernés

- `server/src/realtime/rateLimiter.ts` : la règle (`allow`, `warn`, `drop`, `close`).
- `server/src/realtime/rateLimiter.test.ts` : tests de la règle.
- `server/src/realtime/socketServer.ts` : constantes `RATE_LIMIT` et `RATE_WINDOW_MS`, un `RateLimiter` par connexion.
- `server/src/realtime/socketServer.test.ts` : test du flood avec un vrai serveur.
- `server/src/shared/protocol.ts` : code d'erreur `RATE_LIMITED`.

## Ce qui a changé

- Nouveau code d'erreur `RATE_LIMITED` dans le protocole, avec le message « Attention : trop de messages, ralentis ».
- Côté front, le reducer de combat range toute erreur dans `state.error`. `RateLimitToast` (monté dans `BattleProvider`, donc visible à tout moment du combat) affiche ce message dans un pop-up rouge qui disparaît après 4 secondes. `BattlePage` n'affiche plus ce code en texte simple, pour ne pas le dire deux fois.
- Après une coupure (code 1008), `battleSocket` se reconnecte seul au bout de 1 s, comme pour toute coupure sauf `replaced` et `unauthorized`.
- Quand le serveur ferme une connexion, les messages déjà acceptés mais encore en file ne sont pas traités (le socket n'est plus ouvert).

## Points ouverts

- Pas de limitation sur l'API HTTP (`express-rate-limit` demanderait une nouvelle dépendance, à valider).
- Le compteur est en mémoire, par serveur : avec plusieurs serveurs, il restera par connexion, donc sans changement.
- Le front ne s'arrête pas de se reconnecter après une coupure pour flood : un front qui enverrait en boucle par erreur reviendrait chaque seconde. Il faudrait un statut dédié dans `SocketStatus` si le cas se présente.
