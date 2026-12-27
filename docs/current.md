# Journal de bord (current)

Les entrées les plus récentes sont en haut. On ajoute, on ne réécrit pas l'historique. Règles complètes dans `CLAUDE.md`, section 10.

Format d'une entrée :

```
## AAAA-MM-JJ : titre court (IA ou auteur)
- **Fait** : ce qui a été ajouté ou modifié.
- **Pourquoi** : la raison du choix, les alternatives écartées.
- **Fichiers** : liste des fichiers touchés.
- **À suivre** : points ouverts, tests manquants, risques.
```

---

## 2026-12-27 : combat entre amis par invitation (Claude)
- **Fait** : un joueur peut défier un ami depuis la page Amis, l'ami accepte ou refuse, et le
  combat qui part est **amical** (non classé, aucun effet sur le MMR). Détail complet dans
  `docs/documentation/combat-amis.md`.
  - **Protocole** : quatre messages client (`INVITE_FRIEND`, `ACCEPT_INVITE`, `DECLINE_INVITE`,
    `CANCEL_INVITE`), trois messages serveur (`INVITE_SENT`, `INVITE_RECEIVED`, `INVITE_CLOSED`),
    trois codes d'erreur (`NOT_FRIENDS`, `FRIEND_AWAY`, `UNKNOWN_INVITE`) et `INVITE_MS` (60 s).
  - **Serveur** : nouvelle classe `FriendInvites` (en mémoire, comme la file et les salles) qui
    tient les invitations, leur chrono, et les ferme en cascade (acceptation, refus, annulation,
    expiration, déconnexion, départ en combat). Une fois acceptée, l'invitation rejoint le chemin
    existant `PendingMatches` → `RoomManager` avec `ranked = false` : la mise en place, le tirage
    au sort et le combat sont strictement les mêmes que pour un match de la file.
  - **Front** : bouton « Défier » dans la ligne d'un ami, pastille « Défi · pseudo » dans la barre
    de navigation (pendant de la pastille de recherche), et boîte aux lettres des invitations
    reçues en bas à droite, montée au-dessus des routes : une invitation arrive et se répond depuis
    n'importe quelle page.
  - **Tests** : `friendInvites.test.ts` (10 tests) ajouté au script `test`, plus les nouveaux
    messages dans `parseMessage.test.ts`. 135 tests au vert, `tsc`, lint et build propres.
- **Pourquoi** : c'était la dernière ligne « à faire » de la V1 sociale du combat. Trois choix
  méritent d'être notés.
  1. **Non classé.** La règle était déjà écrite dans `matchmaking.md` avant la fonctionnalité :
     entre amis on peut convenir de perdre, donc laisser bouger le MMR offrirait une montée au
     classement à deux comptes complices.
  2. **Une seule invitation envoyée à la fois, mais recevoir n'empêche rien.** Bloquer l'invité
     tant qu'il n'a pas répondu aurait donné à n'importe quel ami un moyen de l'empêcher de jouer
     pendant une minute. Du coup, accepter un défi annule celui qu'on avait soi-même envoyé plutôt
     que d'être refusé. Écarté : autoriser plusieurs invitations envoyées, qui permettrait d'être
     apparié deux fois en même temps.
  3. **Rien en base.** Une invitation ne survit pas à la connexion WebSocket des deux joueurs :
     la stocker aurait demandé une table, un nettoyage et une migration pour un état plus court
     qu'une entrée de file. Conséquence assumée, la même que pour la file : un redémarrage du
     serveur efface les invitations en cours.
  Côté sécurité (section 5) : aucune invitation ne transporte de texte libre (rien à modérer),
  l'auteur vient du token et jamais du message, et un défi n'est possible qu'entre amis acceptés,
  déjà connectés et libres — donc aucun moyen nouveau de contacter ou de pister quelqu'un.
- **Fichiers** : `server/src/battle/friendInvites.ts` (nouveau), `friendInvites.test.ts` (nouveau),
  `server/src/realtime/messageHandler.ts`, `parseMessage.ts`, `parseMessage.test.ts`,
  `server/src/services/battle.service.ts`, `server/src/repositories/friendship.repository.ts`,
  `server/src/shared/protocol.ts`, `server/src/index.ts`, `server/package.json`,
  `src/features/battle/components/ChallengeButton.tsx`, `InviteInbox.tsx`, `InvitePill.tsx`,
  `InviteError.tsx` (nouveaux), `assets/InviteInbox.css` (nouveau), `BattleProvider.tsx`,
  `BattlePage.tsx`, `src/features/battle/services/battleReducer.ts`, `hooks/useBattle.ts`,
  `src/features/friends/components/FriendsPage.tsx`,
  `src/features/navigation/components/AppNav.tsx`, `src/features/ui/assets/ui.css`,
  `CLAUDE.md`, `docs/documentation/combat-amis.md` (nouveau), `README.md`, `matchmaking.md`.
- **À suivre** : **essai à deux joueurs réels non fait** (Docker n'était pas lancé) — à rejouer à
  deux comptes avant de fusionner, en vérifiant surtout la déconnexion de l'hôte pendant que
  l'invité répond. Pas de revanche en un clic en fin de combat amical. Pas de limitation de débit
  sur `INVITE_FRIEND` : elle viendra avec la limitation générale des messages WebSocket
  (section 9). Le blocage de joueur reste absent : retirer l'ami est le seul moyen de couper les
  invitations de quelqu'un.

## 2026-12-19 : finitions du matchmaking après essai à deux joueurs (Claude)
- **Fait** : cinq correctifs trouvés en jouant une vraie partie joueur contre joueur.
  1. **Pastille de recherche en haut à gauche** : nouveau bloc `.app-nav__start`, pendant de
     `.app-nav__side`. Elle héritait de la police de la navigation (jusqu'à 25 px) et passait sous
     les onglets : elle est maintenant à `0.72em`, affiche « Recherche » (la phrase entière reste
     en infobulle), se tronque et est bornée à 22 % de la barre.
  2. **L'écran de résultat ne revient plus** : le combat terminé survivait au-dessus des routes
     alors que le drapeau « déjà vu » était local à la page. Nouvelle action `DISMISS_RESULT`, dans
     l'état partagé, déclenchée au clic sur « Rejouer » **et** en quittant `/battle`. Elle n'efface
     qu'un combat dont `result` est renseigné : un combat en cours survit à un aller-retour.
  3. **La carte étudiante de l'adversaire** est envoyée dans `BATTLE_STATE` (`opponentCard`) et
     affichée sur le terrain et l'écran de fin, à la place du robot. Uniquement si la carte est
     `approved` : une carte en modération ne doit pas être montrée à un autre joueur.
  4. **Aucune action avant la fin de l'intro** : `Room.play` répond `NOT_READY` tant que les 5 s
     d'intro ne sont pas passées, et `INTRO_MS` vit dans `@shared/protocol` (le client attendait
     4,7 s contre 5 s côté serveur).
  5. **La pièce du tirage au sort porte le nom de l'adversaire** au lieu d'un « Bot » écrit en dur,
     qui mentait dès qu'on jouait contre un humain. Le nom est tronqué dans le disque si besoin.
  Panneau de recherche centré au passage. 125 tests au vert, `tsc`, lint et build propres.
- **Pourquoi** : le point 4 est un vrai trou d'autorité serveur, pas un détail d'animation. La
  salle attendait bien 5 s avant de lancer le premier tour, mais `play()` ne vérifiait rien : un
  client qui n'attend pas l'intro — c'est exactement ce qu'a fait le script qui servait d'adversaire
  pendant l'essai — frappait pendant que l'autre regardait encore la pièce tomber. Règle 3 de la
  section 5 : le serveur est la seule autorité. Le point 3 applique la règle 1 (affichage minimal :
  pseudo et carte) sans croiser la règle 5 (modération avant mise en jeu), d'où le filtre sur
  `approved`.
- **Fichiers** : `server/src/shared/protocol.ts` (`StudentCardView`, `INTRO_MS`, `opponentCard`),
  `server/src/battle/room.ts` (carte du participant, garde d'intro), `battle/setup.ts`,
  `battle/roomManager.ts` (texte de `NOT_READY`), `server/src/services/battle.service.ts`
  (`toCardView`), tests de salles et de file ajustés ; `src/features/battle/` :
  `components/StudentBadge.tsx`, `BattleBoard.tsx`, `BattleResult.tsx`, `BattlePage.tsx`,
  `components/QueueIndicator.tsx`, `components/CoinToss.tsx`, `assets/CoinToss.css`,
  `services/battleReducer.ts`, `hooks/useBattle.ts`,
  `assets/QueueIndicator.css`, `assets/QueueWait.css` ; `src/index.css`,
  `src/features/navigation/components/AppNav.tsx` ; `docs/documentation/combat.md`,
  `docs/documentation/matchmaking.md`.
- **À suivre** : la carte de l'adversaire n'est pas encore envoyée dans `MATCH_FOUND`, donc l'écran
  de mise en place n'affiche que le pseudo. Rien ne limite encore le débit des messages WebSocket
  (phase 8). Les combats contre un bot abandonnés par un script d'essai restent en base : sans
  intérêt, mais à ne pas confondre avec de vraies parties lors de l'équilibrage de la phase 9.

## 2026-12-19 : remise en ordre du lancement d'un combat, mise en place et recherche non bloquante (Claude)
- **Fait** : l'ordre des étapes est inversé. On **cherche d'abord** (`JOIN_QUEUE` ne porte plus de
  cartes de départ), le match trouvé ramène le joueur sur le terrain, et c'est **là** qu'il pose
  ses 3 cartes, en 30 s (`LINEUP_MS`), via un nouveau message `SET_LINEUP`. Nouveau module serveur
  `battle/pendingMatches.ts` (match trouvé → cartes reçues → combat lancé), nouveau type `Fighter`
  (deck sans cartes de départ) et `toParticipant` pour la jonction. La recherche **ne bloque plus
  le jeu** : l'état du combat est monté dans un `BattleProvider` au-dessus des routes, une pastille
  dans la barre de navigation montre la recherche et permet de l'annuler depuis n'importe quelle
  page, et `MATCH_FOUND` ramène automatiquement sur `/battle`. Le combat contre un bot passe par le
  même chemin (match instantané). 9 nouveaux tests (125 au total).
- **Pourquoi** : demande de l'équipe. Choisir ses cartes avant de savoir contre qui on joue n'a pas
  de sens, et la recherche bloquait tout le jeu derrière un écran d'attente. L'ordre met l'étape
  longue (l'attente) là où elle ne coûte rien, et l'étape tactique (les cartes) au moment où le
  joueur sait qui est en face. Faire passer les bots par la même phase évite deux chemins
  parallèles à tester.
- **Décision prise ce jour** : à la fin du chrono de mise en place, le serveur **pose des cartes au
  hasard** dans le deck du joueur silencieux et lance quand même le combat, plutôt que d'annuler.
  Annuler aurait donné une esquive gratuite : il aurait suffi de ne rien choisir pour éviter un
  adversaire. Une **déconnexion** pendant la mise en place annule en revanche le match
  (`MATCH_CANCELLED`), sinon l'adversaire se retrouvait à jouer 30 tours contre un fantôme.
- **Fichiers** : `server/src/shared/protocol.ts` (`LINEUP_MS`, `SET_LINEUP`, `MATCH_FOUND`,
  `LINEUP_SET`, `MATCH_CANCELLED`, `UNKNOWN_MATCH`), `server/src/realtime/` (`parseMessage.ts` +
  test, `messageHandler.ts`), `server/src/battle/` (`pendingMatches.ts` + test, `matchQueue.ts` +
  test, `setup.ts`), `server/src/services/battle.service.ts`, `server/src/index.ts`,
  `server/package.json`, `src/App.tsx`, `src/features/navigation/components/AppNav.tsx`,
  `src/features/battle/` (`BattleProvider.tsx`, `hooks/battleContext.ts`, `hooks/useBattle.ts`,
  `services/battleReducer.ts`, `components/BattlePage.tsx`, `components/MatchSetup.tsx` +
  `assets/MatchSetup.css`, `components/QueueIndicator.tsx` + `assets/QueueIndicator.css`,
  `components/QueueWait.tsx`), `docs/documentation/matchmaking.md`,
  `docs/documentation/combat.md`.
- **À suivre** :
  - Vérifié sur la pile Docker, quatre scénarios : deux joueurs appariés sans cartes choisies puis
    mise en place (aucun combat tant que les deux n'ont pas posé, cartes actives bien celles
    demandées) ; match instantané contre un bot ; joueur silencieux servi d'office au bout de 30 s
    (le serveur a posé 16/17/15 dans son deck) ; déconnexion pendant la mise en place qui libère
    l'adversaire avec `MATCH_CANCELLED`.
  - **Toujours pas vérifié à l'écran** : la pastille de navigation, l'écran de mise en place et le
    retour automatique sur `/battle` n'ont été passés qu'au `lint`, à `tsc` et au `build`.
  - Un joueur ne peut pas refuser un match trouvé (volontaire), mais celui dont l'adversaire se
    désiste doit relancer une recherche à la main : pas de remise en file automatique.
  - Les règles `react-hooks/set-state-in-effect`, `purity` et `refs` du lint interdisent de dériver
    un compte à rebours pendant le rendu : les trois compteurs (pastille, attente, mise en place)
    tiennent donc leur valeur dans un état mis à jour **uniquement** depuis l'intervalle.

## 2026-12-19 : matchmaking joueur contre joueur et MMR (Claude)
- **Fait** : file d'attente en mémoire (`MatchQueue`) avec appariement sur le MMR, fenêtre d'écart
  qui s'ouvre avec l'attente (100 puis +50 toutes les 5 s, plafond 400), repli automatique sur un
  bot au bout de 25 s, MMR caché en base (`users.mmr`, `users.ranked_battles`, départ 1000,
  K = 32 puis 16) appliqué après chaque combat classé, drapeau `battles.ranked`, et côté front le
  choix « Joueur en ligne » dans la liste des adversaires plus un écran d'attente annulable.
  25 nouveaux tests (116 au total).
- **Pourquoi** : phase 7. Les messages `JOIN_QUEUE` / `LEAVE_QUEUE` / `QUEUE_JOINED` /
  `QUEUE_LEFT` étaient déjà dans le protocole depuis la mise en place du temps réel mais n'étaient
  traités nulle part : **aucun message nouveau** n'a été ajouté, ils ont été branchés.
  La file est en mémoire comme les salles de combat, parce qu'un joueur en attente n'a de sens que
  tant que sa connexion est ouverte ; Redis aurait ajouté un service pour un état qui ne doit pas
  survivre à une déconnexion (à revoir quand il y aura plusieurs serveurs).
  L'équipe du joueur est préparée et revalidée **à l'entrée dans la file**, pas à l'appariement :
  le joueur apprend tout de suite que son deck est incomplet, et l'examen de la file (une fois par
  seconde) ne touche pas la base. Contrepartie assumée : revendre une carte pendant l'attente ne
  change pas l'équipe déjà validée, ce qui ne lèse que le joueur lui-même, au plus 25 s.
  L'appariement sert **le plus vieux de la file d'abord**, avec le MMR le plus proche : chercher la
  meilleure paire de toute la file ferait attendre indéfiniment un joueur de MMR extrême. Et les
  **deux** joueurs doivent accepter l'écart (`min` des deux fenêtres), sinon un joueur qui vient
  d'arriver serait aspiré dans un combat déséquilibré par quelqu'un qui attend depuis longtemps.
- **Décisions d'équipe prises ce jour** :
  - Le repli sur un bot est **automatique** à la fin du délai (et non proposé puis accepté). Le
    combat qui en sort n'est pas classé, et l'interface annonce le repli avant et pendant l'attente.
  - La **formule de puissance de deck**, que l'équipe avait reportée « au début de la phase 7 »,
    n'est **pas** tranchée : le matchmaking apparie sur le seul MMR. Aucun champ n'est stocké, les
    trois pistes restent ouvertes en section 9. À reprendre si des decks d'écart évident se
    croisent à MMR égal.
- **Fichiers** : `server/prisma/schema.prisma`, `server/prisma/migrations/20261219000000_add_mmr/`,
  `server/db/dev-seed.sql`, `server/src/battle/` (`queueLogic.ts`, `queueLogic.test.ts`,
  `matchQueue.ts`, `matchQueue.test.ts`, `room.ts`, `roomManager.ts`), `server/src/services/`
  (`mmrLogic.ts`, `mmrLogic.test.ts`, `battle.service.ts`), `server/src/repositories/user.repository.ts`,
  `server/src/realtime/messageHandler.ts`, `server/src/shared/queue.ts`, `server/src/index.ts`,
  `server/package.json`, `src/features/battle/` (`OpponentSelect.tsx` + `OpponentSelect.css`,
  anciens `BotSelect`, `QueueWait.tsx` + `QueueWait.css`, `BattlePage.tsx`, `types.ts`,
  `hooks/useBattle.ts`, `services/battleReducer.ts`), `docs/documentation/matchmaking.md`,
  `docs/documentation/combat.md`, `docs/documentation/README.md`, `CLAUDE.md`.
- **À suivre** :
  - Vérifié en vrai sur la pile Docker, pas seulement en tests : deux comptes de test appariés
    (même `battleId`, chacun voit le pseudo de l'autre), MMR passé à 1016 / 984 après abandon avec
    `ranked = 1` en base, repli sur « Bot Apprenti » après 25 s pour un joueur seul, double
    `JOIN_QUEUE` refusé en `ALREADY_BUSY`, `LEAVE_QUEUE` idempotent.
  - Les réglages de la file (fenêtre 100, pas +50 / 5 s, plafond 400, bot à 25 s) sont posés à vue
    de nez : il n'y a pas de joueurs pour les mesurer. À revoir en bêta fermée avec le temps
    d'attente et l'écart de MMR réels.
  - Pas de limitation de débit sur `JOIN_QUEUE` / `LEAVE_QUEUE` : un client peut entrer et sortir
    en boucle (phase 8, règle 11).
  - Un redémarrage du serveur vide la file, comme il vide déjà les combats en cours.
  - `boosterLogic.test.ts` et `evolutionLogic.test.ts` manquent toujours dans le script `test`
    (écart connu de la section 9, laissé tel quel pour ne pas élargir la PR).
  - Le front n'a **pas** été vérifié à l'écran : seuls `npm run lint`, `tsc` et `npm run build`
    sont passés, et il n'y a pas de test automatique côté front. Les conteneurs ne reçoivent le
    nouveau front qu'au prochain `docker compose up --watch`. L'écran d'attente, le choix
    « Joueur en ligne » et l'annulation restent à regarder.

## 2026-12-18 : compétence cartes, le SQL ne choisit plus d'id (Claude)
- **Fait** : dans `skill/SKILL-CARTE.md`, le SQL d'insertion laisse la base attribuer l'`id` (repris dans `@id`), renseigne `position_collection`, nomme les images d'après le nom de la carte (`battle_SLUG.webp`) et exige un nom unique par type.
- **Pourquoi** : la version précédente prenait le plus grand `id` de `seed.sql` plus 1 avec `ON DUPLICATE KEY UPDATE`. Les cartes étudiantes créées dans l'application prennent ces mêmes `id` : une carte d'équipe pouvait remplacer la description et l'image d'un étudiant sans erreur.
- **Vérifié** : sur une base MySQL jetable, avec une carte étudiante créée après le seed, les deux modèles SQL passés deux fois par `prisma db execute` laissent la carte étudiante intacte, ne créent pas de doublon, et le seed reste rejouable.
- **Fichiers** : `skill/SKILL-CARTE.md`, `docs/current.md`.
- **À suivre** : essayer la compétence sur un vrai thème. L'`id` d'une carte peut différer d'une base à l'autre, ne pas l'écrire en dur ailleurs.

## 2026-12-17 : entrée en combat, écran de jeu et correctifs d'affichage (Claude)
- **Fait** : découpage du lancement d'un combat en deux pages (choix du bot façon « Play Bots », puis zoom sur le terrain vide et choix des 3 cartes) ; tirage au sort animé après la mise en place ; temporisation `introMs` côté serveur avant le premier tour ; énergie affichée en billes hors du terrain, en miroir entre les deux camps, et réutilisée comme indicateur de coût sur les capacités ; profils déplacés au bout des bandes de cartes ; modale `ConfirmModal` à la place de `window.confirm` pour l'abandon.
- **Pourquoi** : le bot qui jouait en premier attaquait pendant que les cartes se posaient encore, ce qui donnait l'impression d'une double mise en place. Le tirage au sort rend le choix du premier joueur lisible, et la temporisation est côté serveur parce que lui seul fait autorité (section 5, règle 3) : un message « prêt » envoyé par le client lui aurait laissé le contrôle du rythme. Les profils flottaient en absolu dans les coins et chevauchaient le terrain dès que la fenêtre était courte.
- **Fichiers** : `server/src/battle/room.ts`, `server/src/battle/roomManager.test.ts`, `src/features/battle/components/` (`BattlePage`, `BattleBoard`, `BattleStage`, `BotSelect`, `BotAvatar`, `CoinToss`, `LineupPicker`), `src/features/battle/assets/` (`BattleBoard.css`, `BattleStage.css`, `BotSelect.css`, `CoinToss.css`, `LineupPicker.css`), `src/features/battle/hooks/useCardFlight.ts`, `src/features/ui/components/ConfirmModal.tsx`, `src/features/ui/assets/ConfirmModal.css`, `docs/documentation/combat.md`.
- **À suivre** :
  - Une refonte complète de la mise en page façon jeu de cartes a été tentée puis annulée : seuls la place des profils et l'affichage de l'énergie ont été conservés. Ne pas la relancer sans accord de l'équipe.
  - Trois artefacts d'affichage identiques ont été corrigés et viennent tous de la même cause : une couche de composition qui n'est pas réinvalidée. `animation: ... both` garde son image finale et donc un `transform` appliqué en permanence (deux cas), et une transition d'`opacity` place l'élément sur sa propre couche au moment où son texte change (le bouton « Commencer le combat », corrigé en remontant le bouton via une `key`). À surveiller ailleurs dans le projet.
  - `--surface-raised` n'existe pas dans `src/index.css` : le badge « Bot » n'avait aucun fond. Corrigé en `--surface-2`. Plus aucune référence à un jeton inexistant.
  - Non testé automatiquement : tout l'habillage est du CSS, vérifié à l'œil. Le serveur reste couvert (91 tests).
  - Toujours à faire pour la phase 6 : le remplacement par un bot quand la file d'attente est vide, qui dépend de la file de la phase 7.

## 2026-12-16 : bots de niveaux 2 et 3, paliers de MMR et étiquette « Bot » (Claude)
- **Fait** : deux nouvelles stratégies de bot (tactique à priorités fixes, et notation de toutes les
  actions légales), quatre paliers de bot (800 / 1000 / 1200 / 1400) choisis par le joueur avant le
  combat, drapeau `opponentIsBot` dans `BATTLE_STATE` et badge « Bot » dans l'interface. 15 nouveaux
  tests (89 au total).
- **Pourquoi** : il n'y avait qu'un bot, qui jouait au hasard, donc rien à mesurer et rien à battre.
  Les paliers sont **mesurés** par un tournoi toutes rondes de 500 combats par paire, pas estimés :
  Novice < Apprenti < Stratège < Vétéran, avec 76 / 80 / 85 % contre le bot aléatoire.
- **Résultat contre-intuitif à retenir** : la stratégie notée, plus élaborée, **perd** contre la
  tactique, plus simple (46,8 % contre 49,0 %). En comparant les décisions, une seule différence
  systématique ressort : la tactique se défend là où la notée attaque. Comme le combat se gagne au
  premier à 3 KO, garder une carte en vie vaut plus que gratter quelques dégâts. Les paliers suivent
  donc la force mesurée, pas la sophistication : « Vétéran » (1400) est la stratégie tactique, et la
  stratégie notée est descendue à « Stratège » (1200). Première version de ce travail : l'inverse,
  ce qui donnait un niveau « Difficile » plus faible que « Normal ».
- **Fichiers** : `server/src/battle/bots/` (`botLogic.ts`, `tacticalBot.ts`, `expertBot.ts`,
  `botLogic.test.ts`, `index.ts`), `server/src/shared/bots.ts`, `server/src/shared/protocol.ts`,
  `server/src/battle/room.ts`, `server/package.json`, `src/features/battle/` (`LineupPicker.tsx`,
  `BattlePage.tsx`, `BattleBoard.tsx`, `BattleResult.tsx`, `services/battleReducer.ts`,
  `hooks/useBattle.ts`, `assets/LineupPicker.css`, `assets/BattleBoard.css`).
- **À suivre** :
  - Les mesures utilisent un **jeu de cartes inventé**, car les statistiques des vraies cartes de
    combat ne sont pas arrêtées (section 9). Tout le réglage est à refaire en phase 9 ; les poids de
    la stratégie notée sont déjà sortis dans `EXPERT_WEIGHTS` pour ça.
  - L'écart Stratège (1200) / Vétéran (1400) ne fait que 49 %, là où 200 points de MMR devraient
    donner environ 76 %. Les deux paliers du haut sont trop proches.
  - Le remplacement par un bot quand la file est vide attend la file d'attente (phase 7).
    `botForMmr` est déjà prêt pour ça.
  - Le script de simulation est resté hors dépôt : il deviendra un vrai outil en phase 9.

## 2026-12-16 : écrans du deck et des cartes de départ (Claude)
- **Fait** : page `/deck` refaite sur deux colonnes, avec un panneau de deck fixe à droite
  (compteur, jauge, une ligne par carte avec un filet de l'illustration et la couleur de rareté,
  clic pour retirer). Écran des cartes de départ refait en main alignée horizontalement : les
  cartes choisies montent, les 2 cartes qui partent en réserve sont estompées. La logique de
  sélection et le modèle d'animation sont extraits dans `features/ui` et partagés par les deux
  écrans.
- **Pourquoi** : s'inspirer de MTG Arena et Hearthstone, où le deck reste visible pendant qu'on
  choisit. Les deux écrans faisaient la même chose chacun de son côté, ce qui a produit plusieurs
  bugs identiques : il n'y a plus qu'une source. Le point important est la séparation des axes :
  **la sélection monte la carte (Y), le survol l'avance vers la caméra (Z)**. Tant que les deux
  écrivaient `transform`, la règle la plus spécifique écrasait l'autre, ce qui faisait redescendre
  une carte sélectionnée au survol et donnait l'impression d'un double saut au clic. Chaque état
  écrit maintenant sa propre variable (`--lift`, `--pop`) et un seul `transform` les combine, donc
  la spécificité n'a plus rien à arbitrer. L'animation `@keyframes` est supprimée : la transition
  élastique suffit et son état final ne peut plus diverger de l'état statique.
- **Fichiers** : `src/features/ui/hooks/useCardSelection.ts`, `src/features/ui/assets/cardPick.css`,
  `src/features/deck/components/DeckPage.tsx`, `src/features/deck/assets/DeckPage.css`,
  `src/features/battle/components/LineupPicker.tsx`, `src/features/battle/assets/LineupPicker.css`,
  `server/src/repositories/deck.repository.ts`.
- **Corrigé au passage** : à l'enregistrement du deck, toute la grille passait en `:disabled`
  (opacité 0.4) le temps de la requête et les lignes du panneau se réordonnaient, car la réponse
  du serveur était réinjectée dans la sélection alors qu'elle arrive triée par `card_id`. Seul le
  bouton réagit maintenant à l'attente, et l'ordre choisi par le joueur est conservé. La requête
  Prisma n'avait aucun `orderBy` : l'ordre des lignes n'était donc pas garanti d'une lecture à
  l'autre, il est maintenant explicite.
- **À suivre** : l'ordre des cartes du deck reste un confort d'affichage, il n'est pas stocké
  (pas de colonne de position). Le plateau de combat lui-même n'est pas encore repris.

## 2026-12-16 : deck de 5 cartes de bout en bout (Claude)
- **Fait** : la constitution du deck est terminée, du schéma jusqu'à l'écran. Reprise du commit
  `76d9084` de la branche `deck-back` (modèles `Deck` et `DeckCard`, sans migration ni code),
  ajout de la migration manquante, du repository, du service, des routes `GET` et `PUT /api/deck`,
  de la page `/deck` et du choix des 3 cartes de départ dans le deck. `validateDeck`, qui était
  écrit et testé mais appelé nulle part, devient la règle unique : il valide l'enregistrement du
  deck **et** est rejoué au début de chaque combat. Deck de test ajouté au seed de développement.
- **Pourquoi** : la constitution du deck était marquée « provisoire » dans `CLAUDE.md` (le joueur
  choisissait 3 cartes et le serveur complétait avec 2 cartes tirées au sort dans toute sa
  collection). Un deck enregistré était nécessaire avant le matchmaking (phase 7), qui a besoin
  d'une composition stable. Choix retenus avec l'équipe : **un seul deck par joueur** (contrainte
  d'unicité sur `user_id`, API minimale, pas de notion de deck actif) et **puissance du deck
  reportée** à la phase 7, pour ne pas figer une formule avant d'en connaître l'usage.
  Le hasard disparaît de la préparation du combat : la réserve est exactement les 2 cartes du
  deck non mises en jeu, donc `buildSetup` devient déterministe.
- **Fichiers** : `server/prisma/schema.prisma`, `server/prisma/migrations/20261216000000_add_decks/migration.sql`,
  `server/db/dev-seed.sql`, `server/src/repositories/deck.repository.ts`,
  `server/src/repositories/card.repository.ts`, `server/src/services/deck.service.ts`,
  `server/src/controllers/deck.controller.ts`, `server/src/routes/deck.routes.ts`,
  `server/src/index.ts`, `server/src/battle/setup.ts`, `server/src/battle/setup.test.ts`,
  `server/src/services/battle.service.ts`, `src/features/deck/` (page, service, types, CSS),
  `src/features/battle/components/LineupPicker.tsx`, `src/features/battle/assets/LineupPicker.css`,
  `src/App.tsx`, `src/features/navigation/components/AppNav.tsx`, `CLAUDE.md`,
  `docs/documentation/combat.md`, `docs/documentation/README.md`.
- **Vérifié** : `npm test` côté serveur (74 tests, dont 3 nouveaux sur la réserve déterministe et
  le deck du bot), `tsc --noEmit`, `npm run lint` et `npm run build` côté front. Les 9 migrations
  et les deux seeds ont été rejoués sur un MySQL 8.4 neuf, puis l'API a été lancée contre cette
  base pour vérifier en vrai : `GET`/`PUT /api/deck`, les 5 messages de refus, le combat contre
  le bot (réserve = les 2 cartes non choisies, réserve de l'adversaire non exposée), et les refus
  au lancement (carte hors deck, deck absent, deck incomplet, carte du deck revendue).
- **À suivre** :
  - Formule de puissance du deck à trancher au début de la phase 7.
  - Une carte revendue ou échangée reste affichée dans le deck ; le combat est refusé mais la page
    `/deck` ne le signale pas. À corriger côté revente/échange ou côté affichage.
  - Le champ `name` de `decks` ne sert à rien tant qu'il n'y a qu'un deck par joueur.
  - Reste des phases 6 à 10 : bots de niveaux 2 et 3, MMR et matchmaking, récompenses et
    anti-abus, simulations d'équilibrage, bêta fermée.
  - Constaté au passage, sans rapport avec le deck : un joueur qui a créé une carte étudiante ne
    peut pas être supprimé (`cards.created_by` est en `ON DELETE NO ACTION`), ce qui bloque la
    suppression de compte exigée par la règle 10 (RGPD).

## 2026-12-09 : compétence de création de cartes par IA (Claude)
- **Fait** : `skill/SKILL-CARTE.md`. À partir d'un thème, d'un type (`collection` ou `battle`) et d'une rareté, l'IA produit la fiche de la carte, une consigne d'image à copier dans un générateur et le SQL d'insertion. Elle contient les règles de contenu, la grille d'équilibrage (proposition A) et une direction artistique commune pour toutes les images (tirée de deux illustrations de référence), avec une phrase de variante selon le type. `CLAUDE.md` section 6 mis à jour avec la décision.
- **Pourquoi** : décision de l'équipe : les images générées par IA sont acceptées si un humain les valide ; budget nul. Une compétence (un fichier d'instructions) évite une clé d'API payante, une dépendance et du code applicatif, et ne touche jamais la base : l'équipe génère l'image, l'ajoute et lance le SQL après relecture. Équilibrage : option A (fenêtres tirées des 10 cartes de combat existantes), avec des plafonds qui montent avec la rareté comme demandé ; toutes les cartes existantes respectent la grille.
- **Fichiers** : `skill/SKILL-CARTE.md`, `CLAUDE.md`, `docs/current.md`.
- **À suivre** :
  - La grille d'équilibrage reste une proposition : à valider, puis à vérifier avec les simulations bot contre bot (phase 9).
  - La carte 16 « Stack Overflow à la rescousse » contient le logo d'un site réel (nom et image) : à remplacer.
  - La direction artistique est décrite en mots : tester la consigne sur quelques thèmes et ajuster le bloc commun.
  - Un validateur automatique de la grille (logique pure avec test) pourrait être ajouté si l'outil est repris dans l'application.

## 2026-12-07 : correction de CLAUDE.md et dossier de documentation (Claude)
- **Fait** : `CLAUDE.md` aligné sur le code (avatar, couches, deck, signalement, écarts connus) ; création du dossier `docs/documentation/` pour la documentation rédigée par les IA.
- **Pourquoi** : le fichier décrivait des choses absentes ou différentes dans le code. Les exigences de sécurité sont conservées et les manques listés en section 9. La règle sur `any` en commentaire est remplacée, car l'équipe ne commente pas le TypeScript.
- **Fichiers** : `CLAUDE.md`, `docs/current.md`, `docs/documentation/README.md`.
- **À suivre** : combler les manques de la section 9, en commençant par la sécurité ; écrire `docs/documentation/architecture.md`.

## 2026-12-07 : ajout de CLAUDE.md et du journal dans le dépôt (Claude)
- **Fait** : enregistrement de `CLAUDE.md` et `docs/current.md` à partir des textes fournis par l'équipe, avec la mise en forme Markdown rétablie.
- **Pourquoi** : les deux fichiers n'étaient pas présents sur la branche `archi-ia`. Les écarts constatés avec le code sont listés ci-dessous sans être corrigés, l'équipe doit les trancher.
- **Fichiers** : `CLAUDE.md`, `docs/current.md`.
- **À suivre** :
  - `docs/architecture.md`, cité par `CLAUDE.md` (section 10) et par l'entrée du 2026-12-05, est absent du dépôt.
  - `boosterLogic.test.ts` et `evolutionLogic.test.ts` ne sont pas dans le script `test` de `server/package.json`.
  - `any` sans commentaire dans `studentCardValidation.ts` et `tradeLogic.ts`.
  - Le skill de commit et de PR est dans `skill/SKILL-PR.md`, pas dans `.claude/skills/` (section 11).
  - La carte étudiante stocke un `avatar` ; l'envoi de photo est abandonné, alors que les sections 1 et 5 parlent de photo.
  - Aucun champ de consentement trouvé dans `schema.prisma` (section 5, règle 10).

## 2026-12-05 : ajout de docs/architecture.md (Claude)
- **Fait** : carte du code (données, couches du back, flux complet du combat) et tableau « quoi mettre à jour quand on change X » ; renvoi ajouté dans `CLAUDE.md` section 10.
- **Pourquoi** : qu'une IA comprenne vite le projet et sache exactement quels fichiers, tests et docs mettre à jour après un changement.
- **Fichiers** : `docs/architecture.md`, `CLAUDE.md`, `docs/current.md`.
- **À suivre** : relire la carte avec l'équipe ; elle est écrite d'après la lecture du code, sans exécution.

## 2026-12-05 : mise en place du CLAUDE.md et du dossier docs (Claude)
- **Fait** : ajout de `CLAUDE.md` à la racine (contexte, stack, architecture, règles de code, sécurité, règles du jeu, état d'avancement) et création de `docs/current.md`.
- **Pourquoi** : que chaque IA et chaque membre de l'équipe ait le même contexte et laisse une trace de ce qui est modifié et pourquoi.
- **Fichiers** : `CLAUDE.md`, `docs/current.md`.
- **À suivre** : copier dans `docs/` les règles de combat V1, le plan du système de combat et le plan infra Docker ; trancher les écarts de la section 9 de `CLAUDE.md`.
