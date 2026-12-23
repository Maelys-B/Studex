# Décisions d'équipe

Une ligne par décision prise par l'équipe, la plus récente en haut. On ajoute, on ne réécrit pas : une décision qui change en remplace une autre par une nouvelle ligne.

- 2026-12-23 · Liste des écoles importée de swot (JetBrains, MIT) au lieu d'une liste écrite à la main. Les domaines refusés par swot et les académies `ac-*.fr` sont gardés en base mais bloqués : les adresses d'académie sont surtout celles d'enseignants et du rectorat, des adultes qui n'ont pas à créer une carte étudiante.
- 2026-12-22 · L'adresse d'école sera revérifiée chaque année. Une école peut laisser l'adresse active après le départ de l'élève : une vérification unique à l'inscription ne suffit pas à savoir qui est encore étudiant.
- 2026-12-22 · Pas de blocage depuis l'écran de combat. Bloquer exclut l'autre du matchmaking : un perdant pourrait bloquer chaque adversaire plus fort pour ne plus le croiser. En combat, il n'y a ni chat ni contact, donc rien à bloquer ; le signalement reste possible.
- 2026-12-21 · Vérification étudiant : l'adresse d'école sert aussi d'adresse de connexion, un compte ne peut pas se connecter avant d'avoir cliqué le lien de confirmation (usage unique, valable 24 h). Une seule adresse stockée (règle 4), et aucun compte non vérifié ne touche au jeu.
- 2026-12-21 · Blocage : il retire l'amitié, supprime les demandes d'ami et annule les échanges en cours entre les deux joueurs. Laisser un lien ouvert avec quelqu'un qu'on bloque contredirait la règle 7.
- 2026-12-21 · Blocage silencieux et dans les deux sens : la personne bloquée n'est pas prévenue, ni elle ni celle qui bloque ne voit plus l'autre (recherche, demandes, échanges, matchmaking). Seule la personne qui bloque peut lever le blocage. Prévenir ou laisser voir l'autre exposerait la victime.
- 2026-12-21 · Chaque membre a son propre `docs/CURRENT.local.md` hors git, lu au démarrage par le hook ; plus de `CURRENT.md` commun. Un fichier commun ne parlait que du dernier sujet fusionné et créait des conflits à chaque PR ; l'état commun est la section 7 de `CLAUDE.md`, l'avancement en direct est sur Trello.
- 2026-12-21 · Pas de case de consentement pour l'affichage de la carte étudiante. Le joueur choisit lui-même son nom, son avatar et son école.
- 2026-12-21 · Le message d'un signalement n'est pas passé au filtre de mots. Seuls les admins le lisent : une insulte n'y gêne personne.
- 2026-12-21 · Un chat entre joueurs est prévu hors combat et hors ligue ; aucun chat en combat. La règle 1 visait le combat, pas toute messagerie.
- 2026-12-21 · `docs/BACKLOG.md` fait foi pour les tâches ; le tableau Trello reste une vue graphique. Le backlog est plus à jour que le tableau.
- 2026-12-21 · Coûts d'évolution retenus : 5 / 4 / 3 / 2 (ceux du code), et non 10 / 5 / 3 / 2. Le code fait déjà foi.
- 2026-12-19 · À la fin du chrono de mise en place (30 s), le serveur pose des cartes au hasard pour le joueur silencieux et lance le combat. Annuler aurait offert une esquive gratuite.
- 2026-12-19 · Une déconnexion pendant la mise en place annule le match. Sinon l'adversaire jouerait 30 tours contre un fantôme.
- 2026-12-19 · On cherche l'adversaire d'abord, on pose ses 3 cartes ensuite. Choisir ses cartes sans savoir contre qui on joue n'a pas de sens.
- 2026-12-19 · La recherche d'adversaire ne bloque pas la navigation. L'attente ne doit pas immobiliser le jeu.
- 2026-12-19 · Repli automatique sur un bot après 25 s sans adversaire, combat non classé, annoncé à l'écran. Raison non notée dans le journal.
- 2026-12-19 · La formule de puissance de deck n'est pas tranchée : le matchmaking apparie sur le seul MMR. Ne pas figer une formule avant d'en connaître l'usage.
- 2026-12-17 · Refonte complète de la mise en page du combat annulée ; seuls la place des profils et l'affichage de l'énergie sont gardés. Ne pas la relancer sans accord de l'équipe.
- 2026-12-16 · Un seul deck par joueur. API minimale, pas de notion de deck actif.
- 2026-12-09 · Images de cartes générées par IA acceptées si un membre de l'équipe les valide, via une compétence et non une API payante. Budget nul.
- 2026-12-07 · La carte étudiante utilise un avatar composé dans l'application, pas de photo. Raison non notée dans le journal.
- 2026-12-07 · Pas de commentaires dans le code TypeScript, les explications vont dans `docs/`. Convention de l'équipe.
- 2026-11-23 · Bonus créateur quotidien supprimé (carte Trello archivée ce jour-là). Raison non notée.
- 2026-11-16 · Règles du combat V1 figées ; le détail vit dans `CLAUDE.md`, section 6.
