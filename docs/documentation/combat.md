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
| 1400 | Bot Vétéran | Difficile | Tactique |

### Les deux stratégies

**Tactique** (`tacticalBot.ts`) suit un ordre de priorités fixe : achever la carte adverse si une
attaque payable le permet (la moins chère d'abord) ; sinon, si la carte active ne survivrait pas
à la plus forte attaque que l'adversaire pourra payer au tour suivant, se protéger si le bouclier
suffit, sinon passer sur une carte du banc qui survit ; sinon frapper le plus fort possible.

**Notée** (`expertBot.ts`) donne une note à chaque action légale et prend la meilleure. Elle tient
compte de choses que la tactique ignore : le bouclier adverse (une attaque entièrement absorbée
ne vaut rien), les dégâts gaspillés au-delà des PV de la cible, et l'énergie mise de côté pour
une attaque payable au tour suivant.

Le calcul de la menace est commun aux deux : l'adversaire gagne 1 énergie en début de tour, donc
la menace est la plus forte attaque de sa carte active payable avec `énergie + 1`. Son talent est
connu (il est dans la vue), donc le bonus de `striker` est compté.

### Pourquoi ces niveaux-là

Les paliers viennent de **mesures**, pas d'une intuition. Un tournoi toutes rondes de 500 combats
par paire (`battle/bots/`, ancien script resté hors dépôt) donne le taux de victoire de la ligne
contre la colonne :

| | Novice | Apprenti | Stratège | Vétéran |
| --- | --- | --- | --- | --- |
| Apprenti | 76,2 % | — | 34,8 % | 29,6 % |
| Stratège | 80,0 % | 61,4 % | — | 46,8 % |
| Vétéran | 85,4 % | 68,0 % | 49,0 % | — |

Sur ces cartes inventées, l'échelle était donc croissante. **Attention : c'est l'inverse de ce qu'on attendait.** La
stratégie notée, plus élaborée, perd contre la tactique, plus simple. En regardant les décisions
où elles divergent, une seule différence ressort : la tactique se défend là où la notée attaque.
Dans un combat qui se gagne au premier à 3 KO, garder sa carte en vie vaut plus cher que gratter
quelques dégâts. Les paliers suivent donc la force mesurée et non la sophistication du code : la
tactique est en haut de l'échelle.

Deux limites à garder en tête :

- Les mesures utilisent un **jeu de cartes inventé** pour la simulation, car les statistiques des
  vraies cartes de combat ne sont pas encore arrêtées (voir section 9 de `CLAUDE.md`). Tout ceci
  est à refaire quand elles le seront (phase 9).
- L'écart entre Stratège (1200) et Vétéran (1400) est très faible (49 %) alors que 200 points de
  MMR devraient donner environ 76 %. Les deux niveaux du haut sont plus proches que leur MMR ne
  le laisse croire.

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

Première mesure sur les 10 cartes du seed (2026-12-27, 4000 combats par paire, graine 1), score de
la ligne contre la colonne :

| | Novice | Apprenti | Stratège |
| --- | --- | --- | --- |
| Apprenti | 54,7 % | | |
| Stratège | 54,9 % | 52,5 % | |
| Vétéran | 49,6 % | 47,3 % | 43,7 % |

Les paliers ne sont **plus ordonnés** : le Vétéran (le plus haut) est le plus faible, et aucun écart
n'approche les 76 % attendus. Le tableau précédent, mesuré sur des cartes inventées, ne vaut plus.

Cause observée : les bots posent un bouclier au lieu de garder leur énergie. Sur une carte avec une
défense peu chère et une attaque chère, l'énergie gagnée chaque tour repart aussitôt en bouclier.
La tactique le fait quand aucune attaque n'est payable ; la notée aussi, car un bouclier y vaut au
moins 0 alors que passer son tour est pénalisé. Cela arrive sur environ un tour sur deux pour le
Stratège et le Vétéran, contre un sur quatre pour le Novice. Corriger demande de changer la logique
des bots ; le Vétéran n'utilise pas `EXPERT_WEIGHTS`.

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

Le tirage au sort n'est pas une décision du client : le premier joueur vient de `drawFirstPlayer`, côté serveur, et la pièce ne fait que montrer le résultat. Le client ne pourrait pas non plus décider quand la partie commence sans devenir maître du rythme, ce qu'interdit la règle 3 de la section 5 de `CLAUDE.md`.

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
