# Combat et deck

## Ce que ça fait

### Le deck

Chaque joueur possède **un seul deck de 5 cartes de combat**, enregistré en base. Il le
constitue sur la page `/deck` en choisissant 5 cartes différentes parmi les cartes de
combat de sa collection, puis l'enregistre. Le deck est conservé d'un combat à l'autre.

**Une fois un adversaire trouvé**, le joueur choisit **3 cartes de départ** parmi les 5 de son
deck : 1 carte active et 2 cartes de banc. Les **2 cartes restantes partent automatiquement en
réserve** : elles montent sur le banc quand une carte est mise KO. Ce choix se fait sur le terrain,
en 30 s, pendant la phase de mise en place ; passé ce délai le serveur pose des cartes à la place
du joueur silencieux. Voir [matchmaking.md](matchmaking.md).

Règles vérifiées côté serveur (`validateDeck`) :

| Règle | Message |
| --- | --- |
| Exactement 5 cartes | `Le deck doit contenir 5 cartes` |
| Pas deux fois la même carte | `Le deck ne peut pas contenir deux fois la même carte` |
| Cartes possédées | `Le deck contient une carte que tu ne possèdes pas` |
| Cartes de combat uniquement | `Seules les cartes de combat peuvent être utilisées` |
| Carte jouable (PV + 2 capacités) | `Une carte du deck est inutilisable en combat` |

Le deck est **revalidé au début de chaque combat**, pas seulement à l'enregistrement : si le
joueur a revendu ou échangé une carte de son deck entre-temps, le combat est refusé avec
`NOT_READY`. C'est la règle de sécurité n°3 (le serveur est la seule autorité) : le client
n'envoie qu'une intention, jamais la composition de son deck.

### Le combat (V1, rappel)

1v1, premier à 3 KO, 30 tours maximum. Une action par tour : `USE_ABILITY`, `SWITCH`, `PASS`
(automatique au bout du timer de 30 s), puis `CHOOSE_NEXT` / `CHOOSE_BENCH` après un KO.
Énergie +1 par tour sans plafond. Les détails des règles figées sont dans `CLAUDE.md`, section 6.

Un combat coupé par un redémarrage du serveur est enregistré en nul, avec
`battles.normal_finish = false`, sans reprise possible : voir `redis.md`.

## Pourquoi c'est fait ainsi

**Un seul deck par joueur.** Le schéma autorise techniquement plusieurs decks (table `decks`
séparée, avec un champ `name`), mais une contrainte d'unicité sur `user_id` n'en permet qu'un
pour l'instant. C'est le choix le plus simple pour la bêta : pas de notion de « deck actif » à
gérer, pas d'écran de sélection, une API minimale (`GET` / `PUT` sur une seule ressource).
Garder une table à part plutôt que d'accrocher les 5 cartes directement à `users` permettra de
passer à plusieurs decks plus tard sans réécrire les cartes du deck ni migrer de données.

**La réserve n'est plus tirée au hasard.** Avant, le joueur choisissait 3 cartes et le serveur
complétait avec 2 cartes tirées au sort dans toute sa collection. Deux problèmes : le joueur
ne savait pas avec quoi il allait finir le combat, et deux combats identiques pouvaient se
dérouler différemment. Maintenant la réserve est exactement « les 2 cartes du deck que le
joueur n'a pas mises en jeu ». `buildSetup` n'a donc plus besoin de source d'aléa, ce qui rend
la préparation d'un combat déterministe et testable.

**La contrainte de 5 cartes n'est pas un `CHECK` SQL.** MySQL ne permet pas de sous-requête
dans un `CHECK`, donc compter les lignes de `deck_cards` y est impossible. Le nombre est
vérifié dans `deckService`, dans une transaction. La base garantit en revanche ce qu'elle
peut : un seul deck par joueur (index unique sur `user_id`) et pas de doublon dans un deck
(clé primaire `(deck_id, card_id)`).

**`deck_cards` pointe sur `cards`, pas sur `user_cards`.** La rareté est portée par exemplaire
dans la collection, mais le combat utilise la rareté de base de la carte (`cards.rarity`), pas
celle de l'exemplaire possédé. Lier le deck à un exemplaire précis laisserait croire que la
rareté change quelque chose en combat, ce qui est faux aujourd'hui. La possession est donc
vérifiée par une requête, pas par la clé étrangère.

## Fichiers concernés

**Base de données**
- `server/prisma/schema.prisma` : modèles `Deck` et `DeckCard`.
- `server/prisma/migrations/20261216000000_add_decks/migration.sql` : création des tables.
- `server/db/dev-seed.sql` : un deck de 5 cartes pour les comptes de test qui peuvent combattre.

**Back**
- `server/src/shared/deck.ts` : `DECK_SIZE`, `validateDeck`, `validateLineup` (partagé avec le front).
- `server/src/repositories/deck.repository.ts` : lecture et remplacement du deck.
- `server/src/services/deck.service.ts` : règles d'enregistrement, transaction.
- `server/src/controllers/deck.controller.ts`, `server/src/routes/deck.routes.ts` : `GET` et `PUT /api/deck`.
- `server/src/battle/setup.ts` : `buildSetup` (réserve déterministe), `randomDeck` (deck du bot).
- `server/src/services/battle.service.ts` : charge le deck enregistré et le revalide avant le combat.
- `server/src/repositories/card.repository.ts` : `findOwnedTypes` pour la vérification de possession.

**Front**
- `src/features/deck/` : page `/deck` (constitution du deck), service, types.
- `src/features/battle/components/LineupPicker.tsx` : choix des 3 cartes de départ dans le deck.
- `src/features/ui/hooks/useCardSelection.ts` : sélection de cartes partagée par les deux écrans.
- `src/features/ui/assets/cardPick.css` : animation d'une carte qu'on choisit (voir ci-dessous).
- `src/App.tsx`, `src/features/navigation/components/AppNav.tsx` : route et entrée de navigation.

### Choisir des cartes à l'écran

Les deux écrans de choix (constituer son deck, choisir ses cartes de départ) utilisent le même
hook et la même feuille de style. Le deck reste visible pendant qu'on le constitue, dans un
panneau fixe à droite ; les cartes de départ sont présentées en main alignée horizontalement,
et les 2 cartes qui partiront en réserve sont estompées.

L'animation suit une règle simple : **deux mouvements, deux axes**.

| Geste | Axe | Variable |
| --- | --- | --- |
| Choisir une carte | Y, la carte monte | `--lift` |
| Survoler une carte | Z, la carte avance vers la caméra | `--pop` |

Un seul `transform` combine les deux variables. C'est volontaire : tant que le survol et la
sélection déclaraient chacun leur `transform`, la règle la plus spécifique écrasait l'autre. Une
carte sélectionnée redescendait quand on la survolait, et un clic donnait l'impression de deux
sauts successifs. En écrivant des variables distinctes, la spécificité n'a plus rien à arbitrer.

Troisième état, `card-pick--settled` : une carte qu'on vient de désélectionner redescend
complètement et reste à plat tant que le curseur ne l'a pas quittée. Il faut un état en
JavaScript, car `:hover` reste vrai après le clic et la carte remonterait aussitôt.

**Tests** : `server/src/battle/setup.test.ts` (réserve déterministe, deck du bot, refus),
`server/src/battle/engine.test.ts` (`validateDeck`, `validateLineup`).

## Ce qui a changé

- Les modèles `Deck` et `DeckCard` existaient déjà dans le schéma (branche `deck-back`,
  commit du 2026-12-01) mais **sans migration ni code** : rien n'était utilisable. La migration
  manquante a été écrite et le reste de la chaîne branché.
- `validateDeck` était écrit et testé depuis la mise en place du moteur, mais **n'était appelé
  nulle part** en production. Il est maintenant la règle unique, utilisée à l'enregistrement du
  deck et à nouveau au lancement du combat.
- `Deck.user_id` reçoit une contrainte d'unicité, qui n'était pas dans le commit d'origine, et
  la relation côté `User` passe de `decks Deck[]` à `deck Deck?`.
- `buildSetup` ne prend plus de fonction d'aléa et attend exactement 5 cartes ; la réserve
  vient du deck au lieu d'être tirée au sort dans la collection.
- Le bot se voit attribuer un deck de 5 cartes tirées au sort (`randomDeck`) avant de choisir
  ses 3 cartes de départ, au lieu de piocher dans toutes les cartes de combat du jeu.
- `LineupPicker` lit le deck enregistré au lieu de la collection entière, et renvoie vers
  `/deck` si le deck n'est pas complet.

## Les bots

Quatre niveaux, exposés au joueur avant le combat. Le niveau ne change que la façon de
choisir l'action : tous les bots jouent avec un deck de 5 cartes tiré au sort et sont soumis
aux mêmes règles que le joueur.

| MMR | Nom | Libellé | Stratégie |
| --- | --- | --- | --- |
| 800 | Bot Novice | Découverte | Aléatoire |
| 1000 | Bot Apprenti | Facile | Tactique, avec 35 % de coups au hasard |
| 1200 | Bot Stratège | Normal | Note chaque action possible et prend la meilleure |
| 1400 | Bot Vétéran | Difficile | Anticipe son tour et la riposte adverse |

### Les trois stratégies

**Tactique** (`tacticalBot.ts`) suit un ordre de priorités fixe : achever la carte adverse si une
attaque payable le permet (la moins chère d'abord) ; sinon, si la carte active ne survivrait pas
à la plus forte attaque que l'adversaire pourra payer au tour suivant, se protéger si le bouclier
suffit, sinon passer sur une carte du banc qui survit ; sinon frapper le plus fort possible.

**Notée** (`expertBot.ts`) donne une note à chaque action légale et prend la meilleure. Elle tient
compte de choses que la tactique ignore : le bouclier adverse (une attaque entièrement absorbée
ne vaut rien), les dégâts gaspillés au-delà des PV de la cible, et l'énergie à mettre de côté pour
une attaque pas encore payable.

**Anticipation** (`veteranBot.ts`, le Vétéran) essaie chaque action avec le moteur du jeu, puis
chaque réponse de l'adversaire, et garde l'action dont la pire réponse laisse la meilleure position
(minimax avec élagage). La position est notée sur les KO, les PV et l'énergie
(`VETERAN_SETTINGS`). Il ne reçoit que sa `PlayerView` : la réserve adverse, cachée, est remplacée
par des cartes inventées à partir des cartes visibles.

La profondeur est réglée à 2 tours (le sien et la riposte). Mesuré contre le Stratège : 73 % à 2
tours (600 combats), 91 % à 3 tours, trop fort pour 200 points de MMR.

Le calcul de la menace est commun aux deux premières : l'adversaire gagne 1 énergie en début de tour, donc
la menace est la plus forte attaque de sa carte active payable avec `énergie + 1`. Son talent est
connu (il est dans la vue), donc le bonus de `striker` est compté.

La tactique et la notée économisent aussi leur énergie quand une attaque de la carte active n'est pas
encore payable (voir « Économiser son énergie »).

### Pourquoi ces niveaux-là

Les paliers viennent de **mesures**, pas d'une intuition. Un tournoi toutes rondes de 500 combats
par paire (`battle/bots/`, ancien script resté hors dépôt) donne le taux de victoire de la ligne
contre la colonne :

| | Novice | Apprenti | Stratège | Vétéran |
| --- | --- | --- | --- | --- |
| Apprenti | 76,2 % | — | 34,8 % | 29,6 % |
| Stratège | 80,0 % | 61,4 % | — | 46,8 % |
| Vétéran | 85,4 % | 68,0 % | 49,0 % | — |

Sur ces cartes inventées, la tactique, plus simple, battait la stratégie notée : elle se défendait là
où la notée attaquait.

**Ce tableau ne vaut plus** : il a été mesuré sur un jeu de cartes inventé, et les bots ont changé
depuis. La mesure actuelle est dans « Simulation bot contre bot » ci-dessous.

Les poids de la stratégie notée sont réglables (`EXPERT_WEIGHTS`) justement pour pouvoir refaire
ce réglage en phase 9 sans toucher à la logique.

### Simulation bot contre bot

```bash
cd server && npm run simulate              # 4000 combats par paire, graine 1
cd server && npm run simulate -- 10000 42  # nombre de combats (pair), graine
```

L'outil lit les cartes de combat approuvées **de la base** (la base Docker doit tourner ; hors
Docker, `DB_HOST=127.0.0.1 DB_PORT=3308` et le mot de passe du `.env` de la racine). Des cartes
ajoutées seulement dans ta base locale entrent donc dans la mesure : vérifie le nombre affiché.

- `battle/simulation.ts` : logique pure, qui utilise le même moteur et les mêmes bots que le jeu,
  sans salle ni minuteur.
- `scripts/simulate-bots.ts` : lit les cartes, lance le tournoi, affiche le tableau.

Chaque paire de bots s'affronte en **miroir** : un même tirage (decks, talents, cartes de départ)
est joué deux fois en échangeant les bots, et chacun commence une fois. La chance du tirage pèse
ainsi autant sur les deux. La même graine redonne exactement le même tableau. Le **score** compte
une victoire pour 1 et un nul pour 0,5 ; c'est lui qu'on compare à l'attente Elo (~76 % pour 200
points d'écart).

Mesure sur les 10 cartes du seed (2026-12-27, 4000 combats par paire, graine 1), score de la ligne
contre la colonne :

| | Novice | Apprenti | Stratège |
| --- | --- | --- | --- |
| Apprenti | 82,8 % | | |
| Stratège | 92,3 % | 71,4 % | |
| Vétéran | 94,6 % | 84,3 % | 71,9 % |

Les quatre paliers sont ordonnés. Attentes Elo : environ 76 % pour 200 points d'écart, 91 % pour
400 et 97 % pour 600. La graine 99 donne les mêmes résultats à 2 points près. Le tournoi complet
prend environ 5 minutes.

Après le resserrement de la grille (mêmes réglages, 12 cartes), les paliers tiennent : Apprenti contre
Novice 83,3 %, Stratège contre Apprenti 73,9 %, Vétéran contre Stratège 72,7 %.

Mesure du 2026-12-30, après les changements de PV (mêmes réglages, marge d'environ ±1,5 point) :
Apprenti contre Novice 83,9 %, Stratège contre Apprenti 74,0 %, Vétéran contre Stratège 73,1 %.

**Écart accepté** : le Vétéran reste environ 3 points sous les 76 % attendus. Un combat contre un bot
ne change pas le MMR, qui sert seulement à choisir le bot proposé, et les quatre paliers sont dans
l'ordre. Régler le Vétéran, qui sert aussi à mesurer les cartes, obligerait à refaire ces mesures.

### Économiser son énergie

La tactique et la notée ne dépensent plus en bouclier l'énergie qui servira à une attaque de la carte
active pas encore payable (`savingForAttack` dans `botLogic.ts`). Exception : un bouclier qui sauve
la carte active est toujours posé. Avant ce changement, les bots posaient un bouclier environ un
tour sur deux au lieu d'économiser et n'atteignaient pas leurs grosses attaques : le Vétéran
faisait alors 49,6 % contre le Novice.

### Étiquette « Bot »

Un joueur ne doit jamais croire qu'il affronte un humain. Le serveur envoie donc
`opponentIsBot` dans `BATTLE_STATE`, à partir du type du participant, et l'interface affiche un
badge « Bot ». Le nom seul ne suffirait pas : un joueur pourrait se nommer « Bot ... ». Ce drapeau
sert aussi à masquer le bouton « Signaler », qui n'a pas de sens contre un bot — l'écran de fin
testait jusqu'ici `userId > 0`, ce qui marchait par hasard parce que les bots ont un identifiant
négatif.

### Quand un bot remplace un humain

Un joueur qui attend un adversaire humain depuis 25 s part contre le bot du palier le plus proche
de son MMR (`botForMmr`). Ce combat n'est pas classé. Voir [matchmaking.md](matchmaking.md).

## L'entrée en combat côté client

Lancer un combat se fait en quatre temps.

1. **Choix de l'adversaire** (`OpponentSelect`, ancien `BotSelect`) : « Joueur en ligne » (classé) ou l'un des quatre bots (entraînement, avec son avatar et son niveau — Découverte, Facile, Normal, Difficile). Les MMR ne sont pas affichés : ce sont des valeurs internes de matchmaking, pas une information utile au joueur.
2. **Recherche d'un adversaire**, qui ne bloque pas le reste du jeu (voir [matchmaking.md](matchmaking.md)). Instantanée contre un bot.
3. **Zoom sur le terrain vide** (`BattleStage`). La scène fait un travelling de 1,5 s vers un terrain vide, puis s'assombrit pendant que le sélecteur de cartes apparaît.
4. **Choix des 3 cartes de départ** (`LineupPicker` dans `MatchSetup`, chrono de 30 s), puis mise en place et **tirage au sort** (`CoinToss`).

### Pourquoi une temporisation côté serveur

Le tirage au sort n'est pas une décision du client : le premier joueur vient de `drawFirstPlayer`, côté serveur, et la pièce ne fait que montrer le résultat. Ce tirage utilise la première valeur de la graine : le hasard du reste du combat (choix des bots) vient de `createBattleRandom`, qui saute cette valeur pour ne pas dépendre du résultat du tirage. Le client ne pourrait pas non plus décider quand la partie commence sans devenir maître du rythme, ce qu'interdit la règle 3 de la section 5 de `CLAUDE.md`.

La salle attend donc `introMs` (5 s) avant de lancer le premier tour : elle envoie l'état initial, laisse passer l'intro, puis démarre le chrono. Sans cette attente, un bot qui joue en premier attaquait pendant que les cartes se posaient encore à l'écran, ce qui donnait l'impression que les cartes étaient posées deux fois.

Attendre ne suffisait pas : `Room.play` acceptait n'importe quelle action dès l'ouverture de la salle, donc un joueur dont le client n'attend pas l'intro pouvait frapper pendant que l'adversaire regardait encore la pièce tomber. Deux corrections :

- la salle **refuse** toute action tant que l'intro n'est pas finie (`NOT_READY`, « Le combat n'a pas encore commencé ») ; seul le chrono du premier tour ouvre le jeu ;
- la durée vit dans `@shared/protocol` (`INTRO_MS`), lue par le serveur (`DEFAULT_TIMINGS`) et par l'écran de combat. Le client avait sa propre valeur (4,7 s) plus courte que celle du serveur (5 s), soit 300 ms pendant lesquelles un joueur honnête voyait son action refusée. Comme le chrono du client part à la **réception** de l'état, il reste toujours un peu en retard sur le serveur, jamais en avance.

L'alternative écartée était un message « prêt » envoyé par le client : elle aurait laissé un client modifié retarder indéfiniment le combat.

### Ce que voit le joueur pendant un tour

- **Les cartes** suivent toutes le même format (ratio 5/7), à trois tailles : active, banc, réserve. Elles arrivent en vol depuis la main au début du combat (`useCardFlight`).
- **Les profils** sont posés au bout de la bande de cartes de leur camp, en dehors du terrain. Ils tenaient auparavant dans les coins, en position absolue, et chevauchaient le terrain dès que la fenêtre était courte.
- **L'énergie** est affichée en billes, en dehors du terrain : en bas à gauche pour le joueur, en haut à droite pour l'adversaire, en miroir. Les mêmes billes servent d'indicateur de coût sur les capacités, pour comparer d'un coup d'œil ce qu'on a et ce qu'une attaque coûte. L'affichage s'arrête à huit billes puis passe à « +N », parce que l'énergie monte de +1 par tour sans plafond.
- **Les profils des deux camps montrent la carte étudiante** du joueur, envoyée par le serveur dans `BATTLE_STATE` (`opponentCard`) et affichée par `StudentBadge` sur le terrain comme sur l'écran de fin. C'est l'affichage minimal autorisé par la règle 1 de la section 5 de `CLAUDE.md` : pseudo et carte, rien d'autre. Le serveur n'envoie la carte que si elle est **validée** (`approved`) : une carte encore en modération ne doit pas être montrée à un autre joueur (règle 5). Dans les autres cas — carte en attente, ou bot — le profil retombe sur une silhouette de robot, et le bot garde son étiquette « Bot ».
- **L'abandon** passe par une modale maison (`ConfirmModal`) et non plus par `window.confirm`.

## Points ouverts

- **Puissance du deck : non calculée.** Le matchmaking de la phase 7 apparie sur le seul MMR, la
  formule n'a donc pas été tranchée. Trois pistes étudiées : somme des PV + somme des valeurs de
  capacités ; pondération par l'efficacité (valeur / coût) ; points de rareté. Tant que la formule
  n'est pas fixée, aucun champ n'est stocké. Voir [matchmaking.md](matchmaking.md).
- **Le champ `name` du deck ne sert à rien** tant qu'il n'y a qu'un deck. Il est conservé avec
  la valeur par défaut `Mon deck` pour éviter une migration quand les decks multiples arriveront.
- **Une carte revendue reste dans le deck** jusqu'au prochain enregistrement. Le combat est bien
  refusé, mais la page `/deck` affiche encore la carte manquante comme si elle était là. Il
  faudrait soit signaler la carte perdue sur la page, soit retirer la carte des decks au moment
  de la revente et de l'échange.
- **L'ordre des cartes du deck n'est pas stocké** (pas de colonne de position). Inutile
  aujourd'hui puisque les 3 cartes de départ sont choisies à chaque combat, mais à prévoir si
  l'équipe veut un ordre de départ par défaut.
- **Rareté en combat** : le combat utilise `cards.rarity` et ignore la rareté de l'exemplaire
  possédé. La page `/deck` affiche, elle, le meilleur exemplaire possédé pour la bordure. À
  trancher avec l'équipe : la rareté doit-elle compter en combat ?
- Phase 8 non commencée (récompenses de combat et anti-abus). Phase 9 en cours : l'outil de
  simulation existe, l'équilibrage reste à faire. Le combat entre amis par invitation reste à faire.
