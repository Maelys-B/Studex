# Backlog

Points ouverts vérifiés dans le code. Ce fichier fait foi ; le tableau Trello n'en est que la vue graphique. Une ligne par point, précédée de la personne qui s'en charge (d'après la carte Trello indiquée) ou de « À attribuer ». Quand une personne commence un point, elle ajoute « (en cours) » après son nom et le détaille dans son `docs/CURRENT.local.md` ; le point disparaît d'ici quand il est fusionné.

## Équilibrage (phase 9)
- **Anthonin** · Refaire le tournoi des bots sur les vraies cartes de combat : les paliers 800 à 1400 ont été mesurés sur un jeu inventé.
- **Anthonin** · L'écart Stratège (1200) / Vétéran (1400) ne donne que 49 % de victoires au lieu de ~76 % : les deux paliers du haut sont trop proches.
- **Anthonin** · Le script de simulation bot contre bot est resté hors dépôt : à reprendre comme vrai outil ; les poids sont déjà dans `EXPERT_WEIGHTS`.
- **Anthonin** · Valider la grille d'équilibrage de `.claude/skills/carte/SKILL.md` (encore une proposition) avec les simulations.
- **Anthonin** · Les combats contre un bot abandonnés par des scripts d'essai sont en base (`battles`) : les exclure des statistiques d'équilibrage.
- **Anthonin** · Formule de puissance de deck non tranchée : le matchmaking apparie sur le seul MMR. À reprendre si des decks d'écart évident se croisent à MMR égal.

## Bêta fermée (phase 10)
- **Anthonin** · Réglages de la file posés à vue de nez (fenêtre 100, +50 toutes les 5 s, plafond 400, bot à 25 s) : à mesurer avec les temps d'attente et écarts de MMR réels (Trello #31).

## Combat et social
- **Anthonin** · Combat entre amis par invitation, non classé (Trello #31, match amical).
- **Anthonin** · Nombre de joueurs en recherche affiché pendant l'attente (Trello #31).
- **Anthonin** · Une carte revendue ou échangée reste affichée dans le deck : le combat est refusé, mais la page `/deck` ne le signale pas.
- **Anthonin** · L'ordre des cartes du deck n'est pas stocké (pas de colonne de position) : confort d'affichage seulement.
- **Anthonin** · Le champ `decks.name` ne sert à rien tant qu'il n'y a qu'un deck par joueur.

## Sécurité et RGPD
- **Maëlys** · Secours de la vérification étudiant : carte étudiante vérifiée à la main, image supprimée dès la validation (règle 9, Trello #46).
- **Maëlys** · Masquage des contenus très signalés et pondération selon l'ancienneté du compte (règle 7, Trello #42) ; écran de modération des signalements absent.
- **Anthonin** · CORS ouvert (`cors()` dans `server/src/index.ts`) : à restreindre avant toute ouverture publique (Trello #53).
- **Anthonin** · Suppression de compte absente, et impossible en base : `cards.created_by` est en `ON DELETE NO ACTION` (règle 10, Trello #45).
- *À attribuer* · Filtre de mots absent de la modification du profil (règle 6).

## Contenu
- *À attribuer* · Carte 16 « Stack Overflow à la rescousse » : nom et image montrent un site réel, à renommer et redessiner (forum générique).
- *À attribuer* · Essayer `/carte` sur un vrai thème et ajuster le bloc commun de direction artistique.
- *À attribuer* · Validateur automatique de la grille d'équilibrage (logique pure + test), si l'outil passe dans l'application.

## Dette technique
- *À attribuer* · `boosterLogic.test.ts` et `evolutionLogic.test.ts` existent mais ne sont pas dans le script `test` de `server/package.json`.
- *À attribuer* · `any` encore présent dans `studentCardValidation.ts` (`validateStudentCard`) et `tradeLogic.ts` (`validateSide`, `validateOffer`).
- *À attribuer* · `server/Dockerfile` lance `db:seed:dev` à chaque démarrage : à retirer pour la production.
- *À attribuer* · Corriger `npm audit` côté serveur (6 failles dont 1 critique, `cross-spawn`) et côté front (12 dont 2 critiques), sans `--force`, dans une branche `fix/...`.
- *À attribuer* · Migration vers Prisma 8 : `prisma generate` y est remplacé (appelé par `postinstall`, `postdb:migrate`, `db:deploy`). À faire quand `@prisma/client` et l'adaptateur MariaDB sortent en version 8 ; `npm audit fix --force` installe le CLI 8 seul et casse le projet.
- *À attribuer* · `server/README.md` décrit encore WAMP ; la voie officielle est Docker.
- *À attribuer* · `docs/documentation/architecture.md` n'existe pas ; la carte interactive `docs/floorplan.html` en tient lieu pour l'instant.
- *À attribuer* · Copier dans `docs/documentation/` le plan du système de combat, le plan infra Docker et le Notion « tcg étudiant » (seuls `combat.md` et `matchmaking.md` existent).

## Infra
- **Anthonin** (en cours) · Redis (file, présence) (Infra 1).
- *À attribuer* · File de matchmaking dans Redis, avec un verrou pour que deux serveurs n'apparient pas le même joueur : seulement le jour où il y aura plusieurs serveurs (infra 3). Les combats en cours et la présence vident aussi leurs clés au démarrage, ce qui ne marche qu'avec un seul serveur.
- *À attribuer* · Proxy Caddy, validation des variables d'environnement au démarrage (Infra 1).
- **Anthonin** · ❓ Sort d'un combat en cours quand le serveur redémarre (état en mémoire perdu) : à trancher avant la bêta (Trello #53).
- **Anthonin** · Infra 2 : compose de prod (avec Redis), Cloudflare Tunnel + HTTPS, sauvegardes quotidiennes `mysqldump` avec test de restauration, surveillance, procédure de déploiement (Trello #51, #52, #53).
- **Anthonin** · Infra 3 : VPS en Europe, CI/CD GitHub Actions, staging, test de charge WebSocket (Trello #54, #55, #56).
- *À attribuer* · `server/db/school-domains.sql` ne suit pas swot tout seul : GitHub Action mensuelle qui relance `npm run db:import-swot` et ouvre une PR à relire (écoles ajoutées ou bloquées). En attendant, relancer l'import à la main avant la bêta.

## V2 (à faire plus tard)
- **Maëlys** (en cours) · Mot de passe oublié et bouton pour afficher le mot de passe (Trello #46).
- **Maëlys** · Succès (Trello #37).
- **Maëlys** · Classements individuels (Trello #40).
- **Anthonin** · Mentions légales, confidentialité et export des données personnelles (Trello #45).
- *À attribuer* · Raison du refus d'une carte étudiante : saisie par l'admin, affichée au joueur (Trello #48, #49).
- *À attribuer* · Notifications « booster prêt » et « invitation » ; seule `rarity_unlocked` existe (Trello #58).

## V3 (à faire plus tard)
- **Maëlys** · Ligues par établissement et par promo, écran de ligue, rôles par vote (Trello #5, #11, #16).
- **Maëlys** · Boutique et paiement, abonnement Campus+ (Trello #32, #35).
- **Maëlys** · Statut Diplômé et revérification annuelle de l'e-mail d'école (Trello #41).
- **Anthonin** · Chat de ligue, avec filtre, signalement et modération (règle 1, Trello #20).
- **Anthonin** · Raids 10 contre 10 et leur panneau, classements de ligue par saison (Trello #23, #26, #29).
- **Anthonin** · Personnalisation de la carte : cadres, fonds (Trello #38).
- **Maëlys** · Chat entre joueurs hors combat et hors ligue, avec filtre de mots, signalement, blocage et modération (règle 1, Trello #47).