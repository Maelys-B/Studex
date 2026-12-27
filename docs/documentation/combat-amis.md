# Combat entre amis (invitation)

## Ce que ça fait

Un joueur peut **défier un ami** au lieu de passer par la file d'attente ou par un bot. Le combat
qui en sort est **amical** : il ne touche pas au MMR et n'entre pas dans le classement.

Le chemin complet :

1. **Défi.** Sur la page `/friends`, chaque ami porte un bouton « Défier ». Il envoie
   `INVITE_FRIEND { friendId }` sur la même connexion WebSocket que le reste du combat.
2. **Vérifications du serveur**, dans cet ordre : l'auteur n'est ni en combat, ni dans la file, ni
   déjà en train d'attendre une réponse ; les deux joueurs sont bien **amis acceptés** ; l'auteur a
   une carte étudiante, un talent et un deck de 5 cartes valide (`loadPlayer`) ; l'ami est
   **connecté et libre**.
3. **Invitation ouverte.** L'auteur reçoit `INVITE_SENT`, l'ami `INVITE_RECEIVED`. L'invitation
   vaut **60 s** (`INVITE_MS`).
4. **Pendant l'attente**, une pastille « Défi · *pseudo* » s'affiche dans la barre de navigation,
   à côté de la pastille de recherche, avec un bouton pour annuler. Elle suit le joueur de page en
   page : on peut ouvrir un booster en attendant la réponse.
5. **Chez l'invité**, une carte d'invitation apparaît en bas à droite, visible elle aussi depuis
   n'importe quelle page, avec « Accepter » et « Refuser ».
6. **Accepté** : le serveur ouvre un match en attente (`PendingMatches`) exactement comme un match
   de la file, mais **non classé**. Les deux joueurs reçoivent `MATCH_FOUND`, sont ramenés sur
   `/battle`, posent leurs 3 cartes de départ en 30 s, et le combat part. À partir de là, rien ne
   distingue un combat amical d'un combat classé, sinon qu'il ne change aucun MMR.

### Fin d'une invitation

| Événement | Ce que fait le serveur |
| --- | --- |
| L'invité accepte | Ouvre le match, et **ferme toutes les autres invitations** des deux joueurs |
| L'invité refuse | `INVITE_CLOSED` des deux côtés (« *pseudo* a refusé ton invitation ») |
| L'auteur annule | `INVITE_CLOSED` des deux côtés |
| 60 s sans réponse | `INVITE_CLOSED` des deux côtés |
| L'un des deux se déconnecte | `INVITE_CLOSED` chez l'autre (« *pseudo* s'est déconnecté ») |
| L'un des deux lance un autre combat (file ou bot) | `INVITE_CLOSED` chez l'autre |

Le message de `INVITE_CLOSED` s'affiche côté client dans le coin bas droit et disparaît au bout de
8 s.

### Ce qu'une invitation ne permet pas

- **Pas de texte.** Une invitation ne transporte aucun message libre : seulement un identifiant
  d'ami. Il n'y a donc rien à filtrer et rien à modérer (section 5, règle 1).
- **Pas d'inconnu.** `INVITE_FRIEND` sur un joueur qui n'est pas un ami accepté répond
  `NOT_FRIENDS`. On ne peut pas non plus se défier soi-même.
- **Pas de harcèlement par invitation.** Un joueur n'a **qu'une invitation en attente à la fois**,
  et un ami déjà occupé (en combat, dans la file, en mise en place) ou déconnecté répond
  `FRIEND_AWAY` : on ne peut donc pas empiler les défis sur la même personne. Retirer l'ami coupe
  la possibilité de défi.

## Pourquoi c'est fait ainsi

**Le défi passe par le WebSocket, pas par une route HTTP.** Une invitation n'a de sens que tant
que les deux joueurs sont en ligne : elle a la même durée de vie qu'une entrée de la file
d'attente. La faire passer par l'API aurait demandé de la stocker en base, de la nettoyer, et
d'inventer un moyen de prévenir l'autre joueur en temps réel — alors que la connexion qui sait
faire tout ça est déjà ouverte.

**Les invitations vivent en mémoire** (`FriendInvites`), comme la file (`MatchQueue`) et les salles
(`RoomManager`). Conséquence assumée, identique à celle de la file : **un redémarrage du serveur
efface les invitations en cours**. Rien n'est perdu pour le joueur, qui n'a qu'à défier à nouveau.

**Le combat amical n'est pas classé.** C'était déjà la règle écrite dans `matchmaking.md` avant
que la fonctionnalité existe : entre amis, on peut convenir de perdre. Laisser le MMR bouger
offrirait un moyen trivial de se hisser dans le classement à deux comptes complices. Techniquement,
`pending.open(..., ranked = false)` suffit : `Room` et `saveBattle` savaient déjà ne rien faire du
MMR d'un combat non classé. Le combat est quand même **enregistré** dans `battles` (résultat,
graine, journal), comme les autres.

**Une seule invitation envoyée à la fois.** C'est la version la plus simple de la règle 11
(anti-abus, un seul combat à la fois) : tant qu'on attend une réponse, on ne peut ni rejoindre la
file, ni lancer un bot, ni défier quelqu'un d'autre. Sans ça, un joueur pourrait arroser dix amis
et se retrouver apparié deux fois en même temps.

**Recevoir une invitation ne bloque rien, en revanche.** L'invité peut ignorer le défi et
rejoindre la file : ses invitations reçues sont alors fermées automatiquement. L'inverse — bloquer
l'invité tant qu'il n'a pas répondu — aurait donné à n'importe quel ami un moyen de l'empêcher de
jouer pendant une minute. C'est aussi pour ça que **l'invité peut accepter un défi alors qu'il en a
envoyé un** : accepter annule le sien, plutôt que de refuser l'action.

**L'état de l'invitation est revérifié après chaque `await`.** Charger le deck de l'invité est une
requête à la base : entre son départ et son retour, l'invitation a pu expirer, être annulée, ou
l'hôte a pu partir en combat. Le serveur refait donc le tour des vérifications avant d'ouvrir le
match. C'est la même précaution que `joinQueue` et `playBot` prenaient déjà.

**L'identité ne vient jamais du client** (section 5, règle 2) : `INVITE_FRIEND` ne porte que
l'identifiant de l'ami visé, l'auteur vient du token vérifié à l'ouverture du socket. Un joueur ne
peut donc pas envoyer une invitation au nom d'un autre, ni accepter à la place de quelqu'un :
`ACCEPT_INVITE` et `DECLINE_INVITE` vérifient que c'est bien le destinataire qui répond, et
`CANCEL_INVITE` que c'est bien l'auteur.

**Le deck est chargé à l'ouverture de l'invitation pour l'hôte, à l'acceptation pour l'invité.**
L'hôte apprend tout de suite que son deck est incomplet, au lieu de l'apprendre une minute plus
tard quand l'ami accepte. Même compromis que la file : revendre une carte pendant les 60 s
d'attente ne change pas le deck déjà validé, ce qui ne lèse que l'hôte.

## Fichiers concernés

**Back**
- `server/src/battle/friendInvites.ts` : les invitations en mémoire (ouverture, acceptation, refus,
  annulation, expiration, fermeture en cascade), avec `friendInvites.test.ts` (10 tests).
- `server/src/realtime/messageHandler.ts` : `INVITE_FRIEND`, `ACCEPT_INVITE`, `DECLINE_INVITE`,
  `CANCEL_INVITE`, et les vérifications « déjà occupé » / « ami indisponible ». Ses dépendances
  passent maintenant par un objet d'options (`HandlerOptions`) : la liste positionnelle devenait
  longue avec les invitations et la fonction `isOnline`.
- `server/src/realtime/parseMessage.ts` : lecture des quatre nouveaux messages.
- `server/src/services/battle.service.ts` : `loadInvite` (amitié + combattant de l'hôte).
- `server/src/repositories/friendship.repository.ts` : `findFriend` (ami accepté + pseudo).
- `server/src/shared/protocol.ts` : `INVITE_MS`, les quatre messages client, `INVITE_SENT`,
  `INVITE_RECEIVED`, `INVITE_CLOSED`, et les codes `NOT_FRIENDS`, `FRIEND_AWAY`, `UNKNOWN_INVITE`.
- `server/src/index.ts` : création de `FriendInvites`, fermeture des invitations à la déconnexion.

**Front**
- `src/features/battle/components/ChallengeButton.tsx` : bouton « Défier » / « Annuler le défi »,
  posé dans la ligne d'un ami.
- `src/features/battle/components/InviteInbox.tsx` + `assets/InviteInbox.css` : les invitations
  reçues et le dernier message de fermeture, en bas à droite, au-dessus des routes.
- `src/features/battle/components/InvitePill.tsx` : pastille « Défi · *pseudo* » dans la barre de
  navigation (même habillage que la pastille de recherche).
- `src/features/battle/components/InviteError.tsx` : le message d'erreur d'un défi, affiché sur la
  page Amis.
- `src/features/battle/services/battleReducer.ts`, `hooks/useBattle.ts` : états `sentInvite`,
  `invites`, `inviteNotice` et actions `inviteFriend` / `cancelInvite` / `acceptInvite` /
  `declineInvite`, plus l'action locale `DISMISS_INVITE_NOTICE`.
- `src/features/battle/components/BattleProvider.tsx` : monte la boîte aux lettres au-dessus des
  routes, comme l'état du combat.
- `src/features/friends/components/FriendsPage.tsx` : bouton de défi dans « Mes amis ».
- `src/features/battle/components/BattlePage.tsx`, `src/features/ui/assets/ui.css` : renvoi vers la
  page Amis depuis le choix de l'adversaire (`.page-hint`).
- `src/features/navigation/components/AppNav.tsx` : pastille de défi à côté de celle de recherche.

## Ce qui a changé

- Avant, le seul moyen d'affronter un humain était la file d'attente : on ne choisissait pas son
  adversaire. L'invitation est la **seule** façon de choisir qui on affronte, et elle est limitée
  aux amis, donc à des gens qui se sont acceptés mutuellement.
- `createMessageHandler` prend un objet d'options au lieu de quatre arguments positionnels.
- La ligne « Combat entre amis par invitation : à faire » du tableau d'avancement de `CLAUDE.md`
  passe à « fait ».

## Points ouverts

- **Pas de revanche en un clic** à la fin d'un combat amical : il faut repasser par la page Amis.
  À ajouter quand les récompenses de combat (phase 8) fixeront les limites anti-abus.
- **Pas de limite de débit** sur `INVITE_FRIEND` : un joueur peut enchaîner défi, annulation, défi
  sur le même ami. La règle « une invitation à la fois » borne le dégât, mais la limitation de
  débit générale sur les messages WebSocket (section 9 de `CLAUDE.md`) reste à faire, et couvrira
  ce cas.
- **Pas de blocage de joueur** (section 9) : retirer l'ami est aujourd'hui le seul moyen de couper
  les invitations de quelqu'un.
- **Essai à deux joueurs réels non fait** : la logique est couverte par 10 tests unitaires, mais le
  parcours complet (deux comptes, deux navigateurs) n'a pas pu être rejoué, Docker n'étant pas
  lancé sur la machine au moment du développement. À faire avant de fusionner.
