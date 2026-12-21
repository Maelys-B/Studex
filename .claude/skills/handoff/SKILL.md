---
name: handoff
description: Met à jour docs/CURRENT.local.md (suivi personnel, hors git), DECISIONS.md et BACKLOG.md en fin de session. Se déclenche quand l'utilisateur dit qu'il s'arrête, fait une pause, ou demande de mettre à jour le suivi.
---

1. Lis `docs/CURRENT.local.md` (s'il n'existe pas, crée-le avec les sections ci-dessous), `docs/BACKLOG.md`, puis `git status`, `git diff` et `git log` depuis la dernière mise à jour.
2. Réécris `docs/CURRENT.local.md` en gardant ses sections (En cours, Ce qu'il faut savoir avant de coder, Prochaines étapes, Points ouverts) :
   - mets à jour la date ;
   - remplace « En cours » par ce qui a été fait dans cette session et ce qui reste ;
   - supprime les points ouverts résolus, ajoute les nouveaux ;
   - déplace dans `BACKLOG.md` les points que la personne ne traitera pas dans sa feature en cours, précédés de son prénom ou de « À attribuer » ;
   - dans `BACKLOG.md`, ajoute « (en cours) » après le prénom pour ce que la personne a commencé, et retire les points terminés qui partent en PR ;
   - ne liste pas les fichiers modifiés.
3. Si une décision a été prise avec l'utilisateur dans cette session, ajoute une ligne à `docs/DECISIONS.md`.
4. Si `CURRENT.local.md` dépasse 60 lignes environ, propose ce qui peut passer dans `BACKLOG.md`.
5. Si la feature est terminée et part en PR, rappelle de mettre à jour le tableau de la section 7 de `CLAUDE.md` et la documentation du sujet dans `docs/documentation/`.
6. Montre un résumé des changements à l'utilisateur.
