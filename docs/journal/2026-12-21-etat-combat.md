# État actuel du projet
Mis à jour : 2026-12-21 · Phase en cours : fin de la phase 7 (matchmaking), début de la phase 8 (récompenses, anti-abus)
Décisions : `docs/DECISIONS.md` · Plus tard : `docs/BACKLOG.md` · Historique : git et `docs/journal/`

## Dernier travail
- Réorganisation du suivi : l'ancien journal `docs/current.md` est archivé dans `docs/journal/2026-12.md`.
- Ce fichier, `DECISIONS.md`, `BACKLOG.md` et le skill `/handoff` le remplacent ; `CLAUDE.md` section 10 réécrite.
- Chaque « À suivre » du journal a été revérifié dans le code avant d'être repris ici ou dans le backlog.
- Session précédente (2026-12-19) : matchmaking joueur contre joueur, MMR, mise en place de 30 s après l'appariement, recherche non bloquante, cinq correctifs après un essai à deux joueurs.

## Non vérifié
- Écran de mise en place (`MatchSetup`) et retour automatique sur `/battle` à `MATCH_FOUND` : passés seulement au lint, à `tsc` et au build. L'essai du 2026-12-19 a couvert la pastille, le tirage au sort et l'écran de résultat, sans dire si la mise en place a été regardée.
- Écran d'attente (`QueueWait`), choix « Joueur en ligne » et annulation de la recherche : pas de trace d'une vérification à l'écran.
- Aucun test automatique côté front : tout l'habillage CSS du combat est vérifié à l'œil.

## Points ouverts
1. Aucune limitation de débit sur les messages WebSocket : un client peut enchaîner `JOIN_QUEUE` / `LEAVE_QUEUE` en boucle (règle 11).
2. Récompenses de combat et plafond quotidien de combats récompensés : rien n'existe encore (phase 8).
3. Pas de garde contre le rematch en boucle entre deux mêmes joueurs (règle 11).
4. `MATCH_FOUND` ne porte pas la carte étudiante de l'adversaire (`opponentCard` n'est que dans `BATTLE_STATE`) : l'écran de mise en place n'affiche que le pseudo.
5. Un joueur dont l'adversaire se déconnecte pendant la mise en place reçoit `MATCH_CANCELLED` et doit relancer la recherche à la main (pas de remise en file automatique).

## Prochaines étapes
1. Regarder à l'écran la mise en place, l'écran d'attente et l'annulation sur la pile Docker.
2. Ajouter une limitation de débit sur les messages WebSocket, avec un test.
3. Trancher avec l'équipe le montant des récompenses et le plafond quotidien, puis les écrire en logique pure testée.
4. Envoyer `opponentCard` dans `MATCH_FOUND` (même filtre `approved` que `BATTLE_STATE`).

## Pièges connus
- Les tests ne sont pas découverts automatiquement : tout nouveau `*.test.ts` doit être ajouté au script `test` de `server/package.json`.
- Les salles de combat, les matchs en attente et la file sont en mémoire : un redémarrage du serveur les vide.
- `Room.play` répond `NOT_READY` pendant l'intro ; `INTRO_MS` et `LINEUP_MS` vivent dans `@shared/protocol`, ne pas les recopier en dur côté client.
- La carte étudiante de l'adversaire n'est envoyée que si elle est `approved` : une carte en modération ne doit jamais être montrée à un autre joueur.
- Lint React (`set-state-in-effect`, `purity`, `refs`) : un compte à rebours ne se dérive pas pendant le rendu, sa valeur est un état mis à jour uniquement depuis l'intervalle.
- Artefacts d'affichage : `animation: ... both` laisse un `transform` permanent, et une transition d'`opacity` garde l'élément sur sa propre couche quand son texte change. Remonter l'élément avec une `key` si besoin.
- Sélection de cartes : la sélection écrit `--lift`, le survol `--pop`, un seul `transform` les combine. Ne pas réécrire `transform` dans un état.
- Le SQL d'insertion de cartes ne choisit jamais l'`id` : il diffère d'une base à l'autre (les cartes étudiantes prennent les mêmes). Ne pas écrire d'`id` en dur.
- Les paliers de bot ont été mesurés sur un jeu de cartes inventé, et la stratégie « tactique » (qui défend) bat la « notée » : la force ne suit pas la sophistication.
- Les conteneurs ne reçoivent le nouveau front qu'au prochain `docker compose up --watch`.
