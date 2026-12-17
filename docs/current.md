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
