# Matchmaking et MMR

## Ce que ça fait

Un joueur peut demander un **adversaire humain** au lieu de choisir un bot. L'ordre est le même
que dans n'importe quel jeu en ligne : **on cherche d'abord, on s'équipe ensuite**.

1. **Choix de l'adversaire** sur `/battle` : « Joueur en ligne » (classé) ou l'un des quatre bots
   (entraînement). Aucune carte n'est choisie à ce stade.
2. **Recherche**, qui **ne bloque pas le jeu** : le joueur peut ouvrir des boosters, regarder sa
   collection, modifier son deck. Une pastille dans la barre de navigation montre la recherche en
   cours, le temps écoulé et un bouton pour annuler, depuis n'importe quelle page.
3. **Match trouvé** : le serveur envoie `MATCH_FOUND`, le joueur est ramené sur `/battle`, le
   terrain apparaît avec le nom de l'adversaire en face.
4. **Mise en place** : chacun pose ses 3 cartes de départ (1 active + 2 de banc) en **30 s**
   (`LINEUP_MS`), chrono affiché.
5. **Combat** : dès que les deux joueurs ont posé, le tirage au sort du premier joueur se joue et
   le combat commence.

Un combat contre un bot suit exactement le même chemin : le match est simplement trouvé
instantanément, et le bot pose ses cartes tout seul.

### La file d'attente

La file vit **en mémoire dans le serveur** (`MatchQueue`). Elle contient, pour chaque joueur en
attente : son identifiant, son MMR, l'heure d'arrivée et son **combattant** (`Fighter` : nom,
talent et les 5 cartes de son deck, sans cartes de départ). Elle est examinée à chaque arrivée et
une fois par seconde.

À chaque examen :

1. **Appariement.** On sert d'abord **celui qui attend depuis le plus longtemps**, et on lui donne
   le partenaire au **MMR le plus proche** parmi ceux qu'il accepte. On recommence tant qu'une
   paire est possible.
2. **Repli sur un bot.** Tout joueur qui attend depuis **25 s** sort de la file et part contre le
   bot du palier le plus proche de son MMR (`botForMmr`). Ce combat n'est pas classé.

Deux joueurs qui se sont bloqués ne sont jamais appariés (champ `avoid` de l'entrée, voir `blocage.md`).
Deux joueurs s'acceptent si l'écart de MMR tient dans la fenêtre des **deux** joueurs. La fenêtre
s'ouvre avec l'attente :

| Attente | Écart de MMR accepté |
| --- | --- |
| 0 à 5 s | 100 |
| 5 à 10 s | 150 |
| 10 à 15 s | 200 |
| ... | +50 toutes les 5 s |
| 30 s et plus | 400 (plafond) |

Le joueur quitte la file avec `LEAVE_QUEUE` (pastille de navigation ou bouton « Annuler la
recherche »), en se déconnectant, ou en fermant l'onglet.

Toutes les 2 s, chaque joueur en file reçoit `QUEUE_STATUS` avec le **nombre** de joueurs en
recherche, lui compris (`sendQueueStatus`). Le message ne contient aucun pseudo ni identifiant.
L'écran d'attente l'affiche sous le chrono.

### La mise en place (`PendingMatches`)

Entre « match trouvé » et « combat lancé », le serveur tient un **match en attente** : les deux
combattants, leurs cartes de départ au fur et à mesure qu'elles arrivent (`SET_LINEUP`), et un
chrono de 30 s.

| Événement | Ce que fait le serveur |
| --- | --- |
| Les deux joueurs ont posé | Lance le combat (`createRoom`) |
| Cartes de départ invalides | `ERROR INVALID_LINEUP`, le joueur peut corriger avant la fin du chrono |
| Fin du chrono | **Pose des cartes au hasard** dans le deck du joueur silencieux et lance quand même le combat |
| Un joueur se déconnecte | Annule le match et libère l'autre (`MATCH_CANCELLED`) |

Un bot reçoit ses cartes de départ au moment où le match s'ouvre : face à un bot, le combat part
donc dès que le joueur a posé les siennes.

### Le MMR

C'est un **Elo caché** : il n'est jamais envoyé au client, il ne sert qu'à apparier. Tout le monde
démarre à 1000 (`users.mmr`).

- Facteur K : **32** sur les 20 premiers combats classés, **16** ensuite (`users.ranked_battles`).
- Pas de bonus de marge : un 3-0 et un 3-2 rapportent la même chose.
- **Seuls les combats classés** changent le MMR. Un combat est classé s'il vient de la file **et**
  oppose deux humains (`battles.ranked`). Les combats contre un bot (choisi ou de repli), les
  combats amicaux à venir et les matchs nuls ne changent rien.

Exemple à MMR égal et K = 32 : le vainqueur prend +16, le perdant −16. Battre un adversaire à
+400 points rapporte +15 (avec K = 16) alors que battre un adversaire à −400 ne rapporte que +1.

## Pourquoi c'est fait ainsi

**On cherche avant de s'équiper.** Choisir ses cartes avant de savoir contre qui on joue n'a pas
de sens : l'attente peut durer, et le joueur restait bloqué devant un écran de sélection pendant
que rien ne se passait. L'ordre « recherche → match → terrain » met la seule étape longue
(l'attente) là où elle ne coûte rien, et la seule étape tactique (les cartes) au moment où le
joueur sait enfin qui est en face.

**La recherche ne bloque rien.** L'état du combat vit maintenant dans un `BattleProvider` monté
au-dessus des routes, pas dans la page `/battle` : changer de page ne coupe plus la recherche. La
connexion WebSocket s'ouvre dès la connexion au jeu, et c'est elle qui ramène le joueur sur le
terrain quand `MATCH_FOUND` arrive. Sans ça, ouvrir un booster pendant la recherche aurait
démonté la page, perdu l'état, et le joueur se serait retrouvé en combat sans le savoir.

**Le chrono de mise en place pose des cartes à la place du joueur absent, il n'annule pas le
match.** Annuler aurait donné un moyen simple d'esquiver un adversaire qu'on ne veut pas
affronter : il suffirait de ne rien choisir. Avec un tirage automatique, ne rien faire coûte un
combat mal préparé, ce qui est la bonne incitation. Une déconnexion, elle, annule bien le match :
laisser un adversaire fantôme aurait donné un combat de 30 tours contre quelqu'un qui passe son
tour.

**La file est en mémoire, pas en base ni dans Redis.** Un joueur en attente n'a de sens que tant
que sa connexion WebSocket est ouverte : la file ne survit donc pas plus longtemps que les salles
de combat, qui sont déjà en mémoire (`RoomManager`). Ajouter Redis maintenant aurait demandé une
dépendance et un service de plus pour un état qui ne doit de toute façon pas survivre à une
déconnexion. Conséquence assumée : **un redémarrage du serveur vide la file**. Redis est arrivé en
infra 1 pour les combats en cours et la présence (voir `redis.md`), mais la file reste en mémoire
(décision du 2026-12-23) : Redis n'y servira que le jour où plusieurs serveurs devront partager la
file, avec un verrou.

**Le deck est chargé et revalidé à l'entrée dans la file**, pas au moment de l'appariement
(`loadPlayer`). Deux raisons : le joueur apprend tout de suite que son deck est incomplet, au lieu
de l'apprendre après une minute d'attente ; et l'appariement, qui tourne toutes les secondes, ne
fait aucun accès à la base. Le défaut est connu : revendre une carte **pendant** l'attente ne
change pas le deck déjà validé. Ça ne lèse que le joueur lui-même.

**C'est le plus vieux de la file qui est servi en premier, pas la meilleure paire.** Chercher la
paire la plus serrée de toute la file ferait patienter indéfiniment un joueur de MMR extrême
pendant que des joueurs moyens s'apparient entre eux. L'ordre d'attente met une borne à l'attente,
et la fenêtre qui s'ouvre fait le reste.

**Les deux joueurs doivent accepter l'écart** (`min` des deux fenêtres) et non le plus patient des
deux. Sinon, un joueur qui vient d'arriver serait aspiré dans un combat déséquilibré parce qu'un
autre attend depuis trois minutes.

**Le repli sur un bot est automatique** (choix de l'équipe du 2026-12-19). L'interface annonce le
repli avant et pendant l'attente, et le badge « Bot » reste affiché en combat : personne ne doit
croire qu'il affronte un humain.

**Le MMR est caché.** Rien ne le renvoie au client, même pas en fin de combat. C'est une valeur
d'appariement, pas un score : l'afficher inviterait à jouer pour le chiffre (et à éviter les
combats pour ne pas le perdre), alors que le classement de saison, lui, sera public (V2).

**Le MMR est appliqué après l'enregistrement du combat, dans une transaction.** Les deux MMR sont
lus puis écrits ensemble, pour que le gain du vainqueur et la perte du perdant soient calculés sur
les mêmes valeurs de départ. `ranked_battles` n'est incrémenté que lorsque le MMR change : un nul
ne consomme pas un combat de placement.

**La sécurité ne bouge pas** (section 5 de `CLAUDE.md`) : l'identité vient du token (ni
`JOIN_QUEUE` ni `SET_LINEUP` ne contiennent d'identifiant de joueur), le serveur choisit
l'adversaire, la graine et le premier joueur, et il revalide les cartes de départ reçues. Aucun
message entre joueurs, aucun moyen de choisir qui on affronte, donc rien à profiler.

## Fichiers concernés

**Base de données**
- `server/prisma/schema.prisma` : `users.mmr`, `users.ranked_battles`, `battles.ranked`.
- `server/prisma/migrations/20261219000000_add_mmr/migration.sql` : colonnes + `CHECK (mmr >= 0)`.
- `server/db/dev-seed.sql` : remet les comptes de test à 1000 à chaque démarrage.

**Back**
- `server/src/battle/queueLogic.ts` : logique pure (fenêtre de MMR, choix de la paire, délai du
  bot), avec `queueLogic.test.ts`.
- `server/src/battle/matchQueue.ts` : la file (entrées, examen périodique, ouverture des matchs),
  avec `matchQueue.test.ts`.
- `server/src/battle/queueStatus.ts` : envoi du nombre de joueurs en recherche, avec
  `queueStatus.test.ts`.
- `server/src/battle/pendingMatches.ts` : la mise en place (chrono, cartes reçues, tirage
  automatique, annulation), avec `pendingMatches.test.ts`.
- `server/src/battle/setup.ts` : type `Fighter` et `toParticipant` (deck + cartes de départ →
  participant de combat).
- `server/src/services/mmrLogic.ts` : Elo pur, avec `mmrLogic.test.ts`.
- `server/src/services/battle.service.ts` : `loadPlayer` / `loadBot` / `loadBotForMmr`, et
  application du MMR après un combat classé.
- `server/src/repositories/user.repository.ts` : `findForBattle`, `findRating`, `updateRating`.
- `server/src/realtime/messageHandler.ts` : `JOIN_QUEUE`, `LEAVE_QUEUE`, `PLAY_BOT`, `SET_LINEUP`.
- `server/src/battle/room.ts`, `roomManager.ts` : drapeau `ranked` d'une salle.
- `server/src/index.ts` : file, matchs en attente, sortie de la file et annulation à la déconnexion.
- `server/src/shared/protocol.ts` : `LINEUP_MS`, `SET_LINEUP`, `MATCH_FOUND`, `LINEUP_SET`,
  `MATCH_CANCELLED`, code d'erreur `UNKNOWN_MATCH`.
- `server/src/shared/queue.ts` : `BOT_AFTER_MS`, partagé avec le front pour l'affichage.

**Front**
- `src/features/battle/components/BattleProvider.tsx` + `hooks/battleContext.ts` : état du combat
  au-dessus des routes, et retour automatique sur `/battle` quand un match est trouvé.
- `src/features/battle/components/QueueIndicator.tsx` + `assets/QueueIndicator.css` : pastille de
  recherche dans la barre de navigation. Elle est posée **en haut à gauche** (`.app-nav__start`,
  pendant symétrique de `.app-nav__side` qui tient les pièces et les notifications), dans l'espace
  vide à gauche des onglets. Elle n'hérite pas de la taille de police de la navigation (`0.72em`),
  affiche « Recherche » plutôt que la phrase entière, et se tronque au besoin : à la taille des
  onglets, elle passait sous eux.
- `src/features/battle/components/QueueWait.tsx` + `assets/QueueWait.css` : écran d'attente.
- `src/features/battle/components/MatchSetup.tsx` + `assets/MatchSetup.css` : mise en place
  (adversaire, chrono, choix des cartes, attente de l'adversaire).
- `src/features/battle/components/OpponentSelect.tsx` (ancien `BotSelect`) : « Joueur en ligne » ou
  bot, dans la même liste.
- `src/features/battle/components/BattlePage.tsx` : enchaînement recherche → mise en place →
  combat → résultat.
- `src/features/battle/services/battleReducer.ts`, `hooks/useBattle.ts` : états `queueing`,
  `match`, `lineupSet`, `notice` et actions `joinQueue` / `leaveQueue` / `playBot` / `setLineup`.
  Plus l'action **locale** `DISMISS_RESULT` : voir ci-dessous.
- `src/App.tsx`, `src/features/navigation/components/AppNav.tsx` : `BattleProvider` autour des
  routes, pastille dans la navigation.

## Ce qui a changé

- `JOIN_QUEUE`, `LEAVE_QUEUE`, `QUEUE_JOINED` et `QUEUE_LEFT` **existaient déjà dans le protocole**
  depuis la mise en place du temps réel, mais n'étaient traités nulle part. Ils sont maintenant
  branchés.
- `JOIN_QUEUE` et `PLAY_BOT` **ne portent plus de cartes de départ** : elles arrivent après, dans
  `SET_LINEUP`. Le combat contre un bot passe par le même chemin qu'un combat classé.
- `battleService.preparedBotBattle` (qui préparait un combat complet d'un coup) est remplacé par
  `loadPlayer` / `loadBot`, qui s'arrêtent au deck : un `Fighter` n'a pas encore de cartes de
  départ. `toParticipant` fait la jonction quand elles arrivent.
- `RoomManager.createRoom` prend un troisième paramètre `ranked` (faux par défaut). Une salle ne
  peut être classée que si ses deux participants sont humains, le serveur le revérifie.
- Le front ne monte plus la connexion WebSocket dans la page `/battle` mais dans un fournisseur
  au-dessus des routes : la recherche survit à la navigation.
- `BotSelect` devient `OpponentSelect` (classes `.bot-select`/`.bot-row` renommées en
  `.opponent-select`/`.opponent-row`) ; les bots sont étiquetés « Entraînement ».
- Le remplacement par un bot quand la file est vide, laissé en suspens en phase 6
  (`combat.md`), est fait.

## Fermer l'écran de résultat

Monter l'état du combat au-dessus des routes a eu un effet de bord : le combat **terminé** y
survivait aussi. Le drapeau « résultat déjà vu » était, lui, resté local à la page ; quitter
`/battle` le remettait à zéro sans effacer le combat, donc revenir sur l'onglet Combat réaffichait
l'écran de victoire, et il fallait recliquer « Rejouer » pour atteindre le choix de l'adversaire.

Le congé fait donc partie de l'état partagé : l'action locale `DISMISS_RESULT` efface le combat, et
`BattlePage` la déclenche quand le joueur **quitte la page** comme quand il clique sur « Rejouer ».

La garde qui compte : `DISMISS_RESULT` n'efface que si `view.result` est renseigné. Un combat **en
cours** n'est jamais jeté, sinon un joueur qui passe une seconde sur son deck perdrait son terrain
alors que le serveur, lui, garde la salle ouverte et attend sa reconnexion.

## Points ouverts

- **Puissance de deck : toujours pas calculée.** L'appariement se fait sur le seul MMR. La formule
  (somme PV + valeurs, pondération par l'efficacité, ou points de rareté) reste à trancher ; rien
  n'est stocké tant qu'elle n'est pas fixée.
- **Réglages non mesurés** : fenêtre de départ (100), pas (+50 / 5 s), plafond (400), délai du bot
  (25 s) et chrono de mise en place (30 s) sont posés à vue de nez, faute de joueurs. À revoir en
  bêta fermée avec le temps d'attente et l'écart de MMR réels.
- **Pas de limitation de débit** sur `JOIN_QUEUE` / `LEAVE_QUEUE` : un client peut entrer et sortir
  de la file en boucle. À traiter avec l'anti-abus de la phase 8 (règle 11).
- **Pas de plafond de combats classés par jour** ni de récompenses : phase 8.
- **Un joueur ne peut pas refuser un match trouvé.** C'est volontaire (esquive), mais s'il ferme
  l'onglet pendant la mise en place son adversaire perd son match sans compensation : il doit
  relancer une recherche à la main. Une remise en file automatique est possible plus tard.
- **Un redémarrage du serveur vide la file et les matchs en attente.** Voulu : la file reste en
  mémoire tant qu'il n'y a qu'un serveur. Les combats déjà lancés, eux, sont enregistrés en nul
  (`redis.md`).
- **Combat entre amis par invitation** : pas commencé. Il passera par le même `PendingMatches`
  avec `ranked = false`.
- **Les paliers de bot restent mal calibrés** (écart Stratège / Vétéran trop faible, voir
  `combat.md`) : le repli vise le MMR du joueur, mais la force réelle du palier n'est pas garantie
  tant que l'équilibrage de la phase 9 n'est pas fait.
