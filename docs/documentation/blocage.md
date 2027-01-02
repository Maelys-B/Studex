# Blocage d'un joueur

## Ce que ça fait

Un joueur peut en bloquer un autre depuis la page Amis, par le menu « ⋯ » de chaque ligne (résultats de recherche, demandes reçues, liste d'amis). Une confirmation (`ConfirmModal`) rappelle les effets. Les joueurs bloqués sont listés en bas de la page Amis, avec un bouton « Débloquer ».

Bloquer, dans une seule transaction :

- supprime l'amitié et les demandes d'ami entre les deux joueurs, dans les deux sens ;
- annule les échanges en cours entre eux (statut `cancelled`).

Ensuite, et tant que le blocage existe, **dans les deux sens** :

- ni l'un ni l'autre n'apparaît dans la recherche de l'autre ;
- une demande d'ami répond « Joueur introuvable » (404), la même réponse que pour un joueur qui n'existe pas ;
- un échange est refusé, car ils ne sont plus amis ;
- le matchmaking classé ne les apparie jamais.

La personne bloquée n'est pas prévenue. Seule la personne qui bloque peut lever le blocage. Débloquer ne rétablit ni l'amitié ni les échanges.

## Pourquoi c'est fait ainsi

- Règle 7 de `CLAUDE.md` (section 5) : blocage disponible partout où un joueur en voit un autre. Décisions du 2026-12-21 dans `docs/DECISIONS.md`.
- **Silencieux et dans les deux sens** : prévenir la personne bloquée, ou la laisser encore voir celle qui l'a bloquée, l'aiderait à la contourner ou à la retrouver.
- **404 plutôt que 403** sur une demande d'ami : un message « tu es bloqué » révélerait le blocage.
- **Une ligne par sens** dans `blocks` : si A et B se bloquent tous les deux, chacun garde la main sur son propre blocage.
- **Pas d'écran bloqué dans le combat** : en combat, l'adversaire n'est montré que par son pseudo et sa carte, sans moyen de contact (règle 1).

## Fichiers concernés

- `server/prisma/schema.prisma` (modèle `Block`) et la migration `20261221000000_add_blocks` (contrainte `CHECK` : on ne se bloque pas soi-même).
- `server/src/services/social/blockLogic.ts` (+ test) : qui ne voit plus qui (`hiddenUserIds`, `isBlockedBetween`).
- `server/src/repositories/block.repository.ts`, `services/social/block.service.ts`, `controllers/block.controller.ts`, `routes/block.routes.ts` : routes `/api/blocks`.
- `server/src/repositories/friendship.repository.ts` (`deleteAnyBetween`) et `trade.repository.ts` (`cancelAllBetween`) : nettoyage au moment du blocage.
- `server/src/services/social/friend.service.ts` : recherche filtrée, demande refusée.
- `server/src/battle/queueLogic.ts` (champ `avoid`), `matchQueue.ts`, `realtime/messageHandler.ts` : exclusion au matchmaking.
- `server/db/dev-seed.sql` : efface les blocages des comptes de test à chaque démarrage.
- `src/features/friends/` : `RowMenu` (menu « ⋯ » qui regroupe Retirer, Signaler et Bloquer), appels `fetchBlocked`, `blockUser`, `unblockUser`, section « Joueurs bloqués ».

## Ce qui a changé

- 2026-12-22 : première version côté serveur (table, routes, effets sur amis, échanges, recherche, matchmaking).
- 2026-12-22 : interface dans la page Amis. Les actions secondaires (Retirer, Signaler, Bloquer) passent dans un menu « ⋯ » pour alléger les lignes ; seule l'action principale reste visible.

## Points ouverts

- **Bloquer depuis l'écran de résultat d'un combat** : pas encore de bouton. L'adversaire d'une partie classée peut être un inconnu, c'est l'endroit où le bouton manque le plus.
- **Combat entre amis par invitation** (à faire) : devra vérifier le blocage, même si l'amitié supprimée suffit aujourd'hui.
- **Blocage pendant l'attente en file** : la liste `avoid` est lue à l'entrée dans la file. Un blocage fait pendant l'attente (25 s au plus) ne compte qu'au passage suivant.
- **Cartes étudiantes** : la carte d'un joueur bloqué peut toujours tomber d'un booster ou figurer dans la collection. C'est une carte validée par un admin, pas un contact ; à trancher si l'équipe veut aller plus loin.
- **Limitation de débit** : les routes `/api/blocks` n'en ont pas, comme le reste de l'API (section 9).
