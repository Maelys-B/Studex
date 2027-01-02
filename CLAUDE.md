# CLAUDE.md : Studex (TCG étudiant)

Ce fichier donne à toute IA (Claude Code, Cursor, Copilot, etc.) le contexte du projet. **Lis-le en entier avant de toucher au code.** Si le code et ce fichier se contredisent, dis-le à l'équipe au lieu de choisir en silence, puis mets ce fichier à jour.

## 1. Le projet

Studex est un jeu de cartes à collectionner en ligne pour les étudiants de toute la France. Chaque étudiant crée sa propre carte (nom, prénom, année, école, avatar, rôle). Il n'y a pas d'envoi de photo : la carte utilise un avatar composé dans l'application. Le jeu mélange des cartes étudiantes, des cartes de collection (memes de la vie étudiante) et des cartes de combat.

Fonctionnalités visées : ouverture de boosters, création de sa carte, collection, échanges, combat, classement, signalement, amis, ligues, boutique.

**Sécurité des utilisateurs = priorité n°1.** Les joueurs sont de vrais étudiants, dont des mineurs ou de jeunes adultes. Aucune fonctionnalité ne doit permettre à un prédateur de contacter, repérer ou profiler un joueur (voir section 5).

## 2. Stack et lancement

| Partie | Techno |
| --- | --- |
| Front (racine) | React 19, TypeScript, Vite, React Router 7, CSS par feature |
| Mobile (`mobile/`) | Expo, React Native, TypeScript, `package.json` séparé (en cours, voir `docs/documentation/mobile/`) |
| Back (`server/`) | Node 22, Express 5, TypeScript, Prisma 7 (adaptateur MariaDB), MySQL 8.4 |
| Temps réel | WebSocket avec `ws`, même port que l'API (3000), proxy Vite `/ws` |
| État partagé | Redis 8 avec le client `redis` (combats en cours, présence) |
| Auth | JWT (`jsonwebtoken`), mots de passe `bcryptjs` |
| Mails | `nodemailer`, Mailpit en local (http://localhost:8025) |
| Dev | Docker Compose : `db`, `server`, `web`, `mailpit`, `redis`, `simulator`, `simulator-api` |

Commandes :

```bash
docker compose up --watch            # tout lancer (front 5173, API 3000, Mailpit 8025, simulateur 5174)
cd server && npm run dev             # API seule avec rechargement
cd server && npm test                # tests listés dans le script test de server/package.json
cd server && npm run simulate        # tournoi bot contre bot sur les cartes de la base
cd server && npm run simulate:cards  # force des cartes et de la grille d'équilibrage
cd server && npm run db:migrate -- --name ce_qui_change   # nouvelle migration Prisma
cd server && npm run db:deploy       # appliquer les migrations
cd server && npm run db:seed         # cartes du jeu ; db:seed:dev pour les comptes de test
npm run lint && npm run build        # front (racine)
```

Quand tu changes du code, lance `npm test` côté serveur et `npm run lint` + `npm run build` côté front avant de dire que c'est fini.

## 3. Architecture

### Back (`server/src/`)

Chaque requête traverse les couches dans cet ordre, chaque couche n'appelle que celle du dessous :

`routes/` → `controllers/` → `services/` → `repositories/` → Prisma (`lib/prisma.ts`)

- **routes** : URL, middlewares, controller.
- **controllers** : lisent la requête, valident le format (400), appellent le service, répondent.
- **services** : règles du jeu et transactions (`prisma.$transaction`). Erreurs via `HttpError` (404, 409…).
- **repositories** : seul endroit qui écrit des requêtes. Les services n'importent Prisma que pour ouvrir une transaction et passer le client aux repositories.
- **middleware** : `verifyToken`, `verifyAdmin`, `requireCard`, `errorHandler`.
- `services/` est rangé par sujet : `account/`, `auth/`, `battle/`, `cards/`, `mail/`, `moderation/`, `social/`.
- Logique pure et testable dans `services/<sujet>/*Logic.ts`, `moderation/wordFilter.ts`, `*Validation.ts`.
- `battle/` : moteur de combat pur (`engine.ts`), salles (`room.ts`, `roomManager.ts`), bots (`bots/`).
- `realtime/` : serveur WebSocket, parsing et traitement des messages.
- `shared/` : types, règles et protocole partagés avec le front via l'alias `@shared`. Les types des cartes (`card.ts`) et des boosters (`booster.ts`) n'existent que là. Le mobile n'en importe que des types (`import type`). **Ne pas y mettre de code serveur** (Prisma, Node, secrets).
- `simulator/` : API de l'outil d'équilibrage de l'équipe (service séparé, jamais en production), page dans `src/simulator/`. Voir `docs/documentation/simulateur.md`.
- `generated/prisma/` est généré : ne jamais l'éditer à la main.

### Front (`src/features/<feature>/`)

Une feature = `components/`, `services/` (appels API), `hooks/`, `assets/` (CSS, images), `types.ts`. Tous ces dossiers ne sont pas obligatoires. `cards` contient ce qui dessine une carte (modèles, couleurs de rareté, images) et sert à toutes les autres. Features actuelles : admin, auth, battle, boosters, cards, collection, creation-card, deck, friends, navigation, notifications, profile, reports, trades, ui.

## 4. Règles de code

- **Explique chaque modification de code** : à chaque fois que tu écris ou changes du code, dis ce que tu as modifié et pourquoi (une ou deux phrases par changement). L'équipe apprend en lisant. Garde aussi une trace écrite dans `docs/` (voir section 10).
- TypeScript strict. Pas de `any` (utiliser `unknown` puis vérifier le type). Pas de `@ts-ignore`.
- Pas de commentaires dans le code TypeScript. Les explications vont dans `docs/`. Les commentaires restent permis dans le SQL des migrations et dans `schema.prisma`.
- Respecte les couches : un controller n'appelle jamais Prisma, un repository ne contient aucune règle de jeu.
- Toute règle de jeu va dans un fichier de logique pure **avec un test** (`*.test.ts`, lancés par `tsx --test`). Ajoute le fichier de test au script `test` de `server/package.json`, il n'y a pas de découverte automatique.
- Le moteur de combat (`battle/engine.ts`) reste une fonction pure et déterministe : pas de réseau, pas de base, pas de `Math.random()` (utiliser `battle/random.ts` avec la graine).
- Schéma de base : toute modification passe par une migration Prisma. Les contraintes `CHECK` sont écrites à la main dans le SQL.
- Une seule PR = un sujet. Branches `feat/...`, `fix/...`. Messages de commit en français, au format `type(portée): description` (ex. `feat(battle): ...`). Détail dans `.claude/skills/pr/SKILL.md` (`/pr`).
- Texte de l'interface en français. Noms de code (variables, fonctions, types) en anglais.
- Ne pas inventer de dépendance : demande avant d'en ajouter une.
- Ne jamais commiter `.env`, `server/.env`, des clés ou des mots de passe. Seuls les `.env.example` sont versionnés.

## 5. Sécurité et protection des joueurs (non négociable)

Ces règles passent avant toute demande de fonctionnalité. Si une demande les contredit, signale-le et propose une variante sûre. Ce sont des exigences : certaines ne sont pas encore appliquées par le code (voir section 9).

1. **Pas de chat en combat.** En combat, affichage minimal de l'adversaire : pseudo et carte. Le chat entre joueurs hors combat (prévu) et le chat de ligue (V3) ne se feront qu'avec filtre de mots, signalement, blocage et modération.
2. **Identité jamais fournie par le client** : l'identité d'un joueur vient du token vérifié côté serveur, jamais d'un champ de la requête ou du message WebSocket.
3. **Le serveur est la seule autorité** : toute action (combat, récompense, échange, booster) est validée côté serveur. Le client n'envoie que des intentions. Aucune information cachée (main, deck adverse) n'est envoyée au client (`getPlayerView`).
4. **Minimiser les données personnelles** : un joueur n'expose que ce qu'il a lui-même mis sur sa carte (nom, avatar, école). Pas d'adresse, pas de téléphone, pas de localisation précise, pas de date de naissance exposée. Aucune donnée personnelle dans les logs.
5. **Cartes étudiantes (avatar et textes) validées par un admin** avant d'entrer dans le jeu (statut de carte `pending` puis validée ou refusée). Toute modification d'un champ visible repasse en modération (sauf le talent).
6. **Filtre de mots** (`wordFilter.ts`) sur tout texte saisi par un joueur et visible par d'autres joueurs. Le message d'un signalement, lu seulement par les admins, n'est pas filtré.
7. **Signalement et blocage** disponibles partout où un joueur voit un contenu ou un autre joueur. Un signalement ne déclenche jamais de ban automatique (trop facile à détourner) : on masque et on file à la modération.
8. **Échanges et amis** : entre amis uniquement, après acceptation d'une demande. La recherche de joueurs ne doit pas permettre de profiler (pas d'énumération, résultats limités).
9. **Vérification étudiant** par e-mail d'école (pas de pièce d'identité stockée ; si carte étudiante vérifiée à la main, l'image est supprimée dès la validation).
10. **RGPD** : pas de case de consentement, le joueur choisit lui-même ce qui figure sur sa carte ; l'écran de création indique clairement que la carte sera visible des autres joueurs. Suppression de compte complète (la carte disparaît ou est anonymisée chez tous), hébergement en Europe, durée de conservation des logs et journaux de combat à fixer.
11. **Anti-abus** : limitation de débit sur l'API et les messages WebSocket, plafond quotidien de combats récompensés, un seul combat à la fois, pas de rematch en boucle.
12. Requêtes SQL : uniquement via Prisma (pas de SQL construit à la main avec des entrées utilisateur). CORS strict : seules les adresses de `APP_URL` et `CORS_ORIGINS` sont autorisées (voir `docs/documentation/cors.md`). Les requêtes brutes ne sont permises qu'avec `$queryRaw` en gabarit étiqueté, qui paramètre les valeurs.

## 6. Règles du jeu (état figé)

### Cartes et boosters

- Types de cartes : `collection` (memes), `battle` (combat), `student` (carte d'un étudiant).
- Raretés : commune, peu commune, rare, épique, légendaire. Tirage actuel : 60 / 25 / 10 / 4 / 1 %.
- Un booster = 5 cartes (3 collection, 1 combat, 1 étudiant). Un booster toutes les 2 h, 5 stockables.
- La rareté est portée **par exemplaire** (une carte peut exister en plusieurs raretés dans la collection).
- Monnaie : les « coins ». Revente d'une carte : commune 1, peu commune 2, rare 6, épique 15, légendaire 60.
- Cartes de combat conçues par l'équipe, qui peut se faire aider d'une IA pour le texte, les stats et les images (voir `.claude/skills/carte/SKILL.md`, commande `/carte`). Décision du 2026-12-09 : une IA propose, un membre de l'équipe relit et valide chaque carte (texte, stats, image) avant son entrée dans le jeu. Jamais d'images de memes existants, de logos ou de marques réelles, jamais de meme sur une personne précise sans son accord.
- Équilibrage des cartes de combat (resserré le 2026-12-27) : la rareté monte les plafonds de PV et de valeur des capacités avec un écart faible, grille dans `.claude/skills/carte/SKILL.md`. Depuis le 2026-12-30, une carte à deux attaques a 6 PV de moins au maximum. Depuis le 2027-01-01, une carte avec une attaque de coût 3 et une défense a 8 PV de plus au maximum. Vérifier avec `npm run simulate:cards`.

### Carte étudiante et évolution

- Chaque étudiant crée sa carte à l'inscription ; elle entre dans le pool en commune après validation admin.
- Seules les versions communes tombent des boosters. On monte en rareté en fusionnant des doublons de la même carte.
- Coûts d'évolution dans le code (`evolutionLogic.ts`) : commune→peu commune 5, peu commune→rare 4, rare→épique 3, épique→légendaire 2. Valeurs retenues par l'équipe le 2026-12-21 (le Notion indiquait 10/5/3/2).
- La carte étudiante n'a **aucun rôle en combat** (collection et profil seulement).
- Statut Diplômé : le joueur garde tout, sa carte sort du pool des boosters et devient « vintage ».

### Combat V1 (règles figées le 16 novembre 2026)

- 1v1, une seule partie, **le premier à 3 KO gagne**. Limite de 30 tours (`MAX_TURNS`), départage par KO puis PV restants, égalité parfaite = nul.
- Deck de 5 cartes de combat, enregistré par le joueur et conservé d'un combat à l'autre. **Une fois l'adversaire trouvé**, il en pose 3 (1 active + 2 sur le banc) en 30 s, sinon le serveur les pose pour lui ; les 2 restantes partent en réserve. Premier joueur tiré au sort.
- Énergie : +1 par tour, **sans plafond**.
- Une action par tour : `USE_ABILITY(index)`, `SWITCH(from, to)`, `PASS` (automatique à la fin du timer de 30 s), puis `CHOOSE_NEXT` / `CHOOSE_BENCH` après un KO.
- Chaque carte a des PV et **2 capacités** (type `attack` ou `defense`, coût 1 à 3, valeur). Le type est sur la capacité.
- Défense = bouclier en points qui absorbe la prochaine attaque puis disparaît. Rien ne se restaure : une carte retirée garde ses PV.
- Talents (présents dans le code, pas encore dans les docs) : `striker` (+10 dégâts d'attaque), `guardian` (+15 de bouclier), `energizer` (+1 énergie de départ). Un talent est choisi par le joueur et modifiable sans repasser en modération.
- Pas de types élémentaires ni de cartes objet en V1.
- MMR : Elo caché, départ 1000, K = 32 sur les 20 premiers combats classés puis 16, sans bonus de marge. Bots, amicaux et nuls ne changent pas le MMR.
- Bots toujours étiquetés « Bot », plusieurs profils de MMR (800, 1000, 1200, 1400), proposés quand la file est vide après 20 à 30 s.
- S'inspirer des mécaniques de Pokémon, **jamais de ses noms ni de ses visuels**. Aucun personnage, logo ou visuel protégé.

### Social (V2/V3)

- Amis : recherche + demande à accepter. Échanges cartes ou monnaie entre amis uniquement.
- Ligues par établissement et par promo, raids 10 contre 10 simultanés, classements par saison (top 10 affiché, pas de classement au temps joué). Boutique en argent réel pour des bonus : éviter le pay-to-win sur les classements.

## 7. Où en est le projet

| Domaine | État |
| --- | --- |
| Inscription, connexion, profil, mot de passe | Fait |
| Mot de passe oublié | Fait (lien par mail valable 1 h, toutes les sessions coupées après le changement, bouton pour afficher le mot de passe) |
| Vérification par e-mail d'école | Fait (domaines importés de swot, lien de confirmation 24 h, connexion refusée avant le clic, adresse non modifiable ; sans secours manuel ni revérification annuelle) |
| Création de la carte étudiante + validation admin | Fait |
| Boosters (stock dans le temps, ouverture) | Fait |
| Collection, revente contre coins | Fait |
| Évolution des cartes étudiantes + notifications | Fait |
| Amis (recherche, demandes) | Fait (présence « En ligne » visible des amis acceptés, au chargement de la page) |
| Échanges | Fait (routes et front présents) |
| Suppression de compte | Fait sur le site (délai de 7 jours, annulée en se reconnectant, propriétaires de la carte remboursés et prévenus) |
| Blocage d'un joueur | Fait (page Amis, effets sur amis, échanges, recherche, matchmaking ; pas encore depuis l'écran de combat) |
| Signalement + e-mail aux admins | Fait (sans masquage ni écran de modération des signalements) |
| Moteur de combat pur + tests | Fait |
| Serveur temps réel (WebSocket, salles, timer, forfait, reconnexion) | Fait (combat coupé par un redémarrage du serveur enregistré en nul, `normal_finish = false`) |
| Écran de combat + choix des cartes de départ | Fait (contre un bot ou un joueur) |
| Bots multi-niveaux | Fait (4 paliers 800/1000/1200/1400, étiquette « Bot », niveau choisi par le joueur) |
| Sauvegarde des combats (résultat, graine, journal) | Fait (`battles`) |
| Constitution du deck (5 cartes) | Fait (page `/deck`, `GET` et `PUT /api/deck`, deck revalidé à chaque combat) |
| Matchmaking joueur contre joueur et MMR | Fait (recherche non bloquante, appariement sur le MMR, mise en place de 30 s, repli sur un bot après 25 s, nombre de joueurs en recherche affiché) |
| Application mobile (Expo) | En cours (inscription, connexion, collection avec recherche et filtres, profil, création et modification de la carte, ouverture de boosters, amis en place ; blocage, signalement, échanges et changement de pseudo ou de mot de passe absents, seulement sur le site) |
| Combat entre amis par invitation | À faire |
| CORS limité aux adresses autorisées | Fait (`APP_URL` et `CORS_ORIGINS` dans `server/.env`) |
| Limitation de débit WebSocket + sanctions par compte | Fait (30 messages par 10 s et par connexion ; 1ʳᵉ infraction 30 s sans lancer de combat, 2ᵉ 1 min, 3ᵉ jusqu'à minuit, remise à zéro au bout de 7 jours ; pas de ban automatique ; la 3ᵉ est listée dans la section « Abus de messages WebSocket » de la page Modération) |
| Récompenses de combat + plafond quotidien, autres anti-abus | À faire (phase 8) |
| Simulations bot contre bot, équilibrage | Fait : `npm run simulate` et `simulate:cards`, simulateur web, paliers de bots ordonnés, grille resserrée |
| Bêta fermée (comptes de test uniquement) | À faire (phase 10) |
| Classements, boutique, ligues, raids, succès | À faire (V2/V3) |

## 8. Plan d'infrastructure

- **Infra 1 (dev temps réel)** : Docker avec base, API+WebSocket, front, Mailpit et Redis (combats en cours, présence) sont en place. Restent : proxy Caddy, validation des variables d'environnement au démarrage.
- **Infra 2 (production maison pour la bêta)** : compose de prod (images multi-étapes, utilisateur non-root, base non exposée), Cloudflare Tunnel + HTTPS, sauvegardes quotidiennes avec test de restauration, logs sans donnée personnelle, surveillance, en-têtes de sécurité, limitation de débit.
- **Infra 3 (avant l'ouverture publique)** : VPS en Europe, CI/CD GitHub Actions, staging, test de charge WebSocket, RGPD hébergement, plan de reprise.

## 9. Écarts connus entre docs et code (à trancher avec l'équipe)

- **Talents** : existent dans le code, absents des règles figées. À documenter ou retirer.
- **Back** : la question « Node/TypeScript ou Python » est tranchée de fait (Node/TypeScript, moteur partagé avec le front via `@shared`).
- **Pas de limitation de débit sur l'API HTTP** : à corriger avant toute ouverture publique. Les messages WebSocket sont limités (30 par 10 s et par connexion, coupure au triple) et les récidivistes sont sanctionnés par compte, voir `docs/documentation/limitation-debit-websocket.md`.
- **Un seul serveur** : la file de matchmaking et les salles de combat sont en mémoire ; Redis garde seulement la liste des combats en cours (enregistrés en nul au redémarrage) et la présence, deux clés vidées au démarrage. Plusieurs serveurs demanderont la file dans Redis avec un verrou (infra 3). Voir `docs/documentation/redis.md`.
- **Blocage de joueur** : fait depuis la page Amis, pas encore depuis l'écran de résultat d'un combat (règle 7 : partout où un joueur en voit un autre). Voir `docs/documentation/blocage.md`. Voir `docs/documentation/blocage.md`.
- **Suppression de compte** : faite sur le site (règle 10, voir `docs/documentation/suppression-compte.md`). Restent l'application mobile et la durée de conservation des journaux de combat, qui gardent l'identifiant numérique du joueur.
- **Vérification par e-mail d'école** : faite (règle 9, voir `docs/documentation/verification-email.md`). Manquent le secours par carte étudiante vérifiée à la main (élèves sans adresse d'école reconnue, académies bloquées) et la revérification annuelle.
- **Filtre de mots** : appliqué au pseudo à l'inscription et à la carte étudiante, pas à la modification du profil (règle 6). Le message d'un signalement n'est pas filtré, par choix : seuls les admins le lisent.
- **`any`** encore présent dans `studentCardValidation.ts` et `tradeLogic.ts`.
- **Carte « Stack Overflow à la rescousse »** (id 16) : son nom et son image montrent le logo d'un site réel, ce que la section 6 interdit (« aucun logo ou visuel protégé »). À renommer et à redessiner avec un forum générique.
- **Comptes de test** : `server/Dockerfile` lance `db:seed:dev` à chaque démarrage, à retirer pour la production.
- **WAMP** est encore décrit dans `server/README.md` ; la voie officielle est Docker.
- Points de règles encore ouverts : stats exactes des premières cartes de combat, sort du bouclier lors d'un échange de carte, qui peut faire évoluer une carte, rôle du champ « rôle » de la carte, abonnement limité aux cosmétiques ou non.

## 10. Suivi du travail

- **Chaque membre a son propre `docs/CURRENT.local.md`**, ignoré par git : son travail en cours, ses prochaines étapes, ses points ouverts. Le hook `SessionStart` de `.claude/settings.json` le lit au début de chaque session (démarrage, reprise, `/clear`, résumé). L'état commun du projet est la section 7 de ce fichier ; qui fait quoi en ce moment est sur Trello.
- **À la fin d'une session** : lancer `/handoff`, ou appliquer ces règles à la main :
  - `docs/CURRENT.local.md` est **réécrit**, pas complété. Il décrit l'état actuel en 60 lignes environ.
    Un point résolu est supprimé. Il ne contient pas de liste de fichiers modifiés.
  - `docs/DECISIONS.md` reçoit **une ligne** quand l'équipe tranche une question.
  - `docs/BACKLOG.md` reçoit les points qui ne seront pas traités dans la phase en cours.
  - Le détail technique va dans le message de commit, la PR ou `docs/documentation/`.
- **Avant une PR** : mettre à jour le tableau de la section 7 et la documentation de la feature.
- `docs/journal/` est une archive : on ne le modifie pas.

## 11. Skills

Les skills du projet sont dans `.claude/skills/<nom>/SKILL.md` : `/pr` (commits et PR), `/carte` (création d'une carte), `/handoff` (suivi de fin de session). Ils se lancent avec leur commande ou se déclenchent seuls quand la demande correspond. Ces skills, comme ceux fournis par l'outil, **sont à suivre**. Avant une tâche, vérifie s'il en existe un qui correspond (code, revue, tests, documentation, design, déploiement, etc.), lis son `SKILL.md` en entier et applique ses étapes à la lettre. Un skill ne remplace pas les règles de ce fichier : en cas de conflit, la section 5 (sécurité) l'emporte toujours, et signale le conflit à l'équipe.

## 12. Comment travailler avec ce projet

- Avant de coder, lis le code voisin et imite son style (indentation, nommage, structure en couches).
- Fais le plus petit changement qui répond à la demande. Pas de refactor non demandé.
- Si une règle de jeu manque ou est ambiguë, **ne l'invente pas** : liste les options et pose la question.
- Si ta modification change une règle, une route ou l'état d'avancement, mets à jour ce fichier (section 7 pour l'état d'avancement) et la documentation du sujet dans la même PR.
- Les documents de référence (règles de combat V1, plan du système de combat, plan infra Docker, Notion « tcg étudiant ») sont dans le Projet Claude « TCG - Étudiant ». Pour que toute IA les ait aussi, copie-les dans le dossier `docs/documentation/` du dépôt.
- Ne mets jamais de vraies données d'étudiants dans les seeds, les tests ou la bêta. Comptes de test uniquement.
