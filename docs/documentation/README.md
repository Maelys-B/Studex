# Documentation du projet

Ce dossier contient la documentation par sujet rédigée par les IA et l'équipe. L'état du projet est dans la section 7 de `../../CLAUDE.md` (et le travail en cours de chacun dans son `../CURRENT.local.md`, hors git), les décisions dans `../DECISIONS.md`, les points reportés dans `../BACKLOG.md` ; l'ancien journal est archivé dans `../journal/`.

## Règles

- Un fichier par sujet, en minuscules : `combat.md`, `boosters.md`, `securite.md`, `infra.md`. Les sujets de l'application mobile vont dans `mobile/`.
- Avant de créer un fichier, vérifier qu'un document ne couvre pas déjà le sujet.
- Mettre à jour le document dans la même PR que le code.
- Écrire en français, sans donnée personnelle, clé ni mot de passe.
- Ajouter le document à l'index ci-dessous.

## Modèle

```markdown
# Titre du sujet

## Ce que ça fait
## Pourquoi c'est fait ainsi
## Fichiers concernés
## Ce qui a changé
## Points ouverts
```

## Index

- [blocage.md](blocage.md) — bloquer un joueur, effets sur les amis, les échanges, la recherche et le matchmaking.
- [combat.md](combat.md) — deck de 5 cartes, cartes de départ, règles du combat V1.
- [cors.md](cors.md) — sites autorisés à appeler l'API depuis un navigateur.
- [limitation-debit-websocket.md](limitation-debit-websocket.md) — nombre de messages WebSocket limité par connexion, avertissement puis coupure.
- [matchmaking.md](matchmaking.md) — file d'attente, MMR caché, repli sur un bot.
- [mot-de-passe-oublie.md](mot-de-passe-oublie.md) — lien de réinitialisation par mail, sessions coupées après le changement, bouton pour afficher le mot de passe.
- [redis.md](redis.md) — combats coupés par un redémarrage (nul, `normal_finish`), présence des amis.
- [suppression-compte.md](suppression-compte.md) — suppression après 7 jours, annulation en se reconnectant, remboursement des propriétaires de la carte.
- [verification-email.md](verification-email.md) — inscription avec l'adresse d'école, lien de confirmation, liste des écoles importée de swot.

### Application mobile

- [mobile/installation.md](mobile/installation.md) — lancer l'application Expo, joindre l'API depuis un téléphone.
- [mobile/navigation.md](mobile/navigation.md) — écrans, onglets et rôle des dossiers.
- [mobile/connexion.md](mobile/connexion.md) — connexion, inscription, token rangé sur le téléphone, écrans réservés aux joueurs connectés.
- [mobile/collection.md](mobile/collection.md) — grille des cartes du joueur, images partagées avec le site.
- [mobile/boosters.md](mobile/boosters.md) — stock, ouverture et découverte des cartes.
- [mobile/amis.md](mobile/amis.md) — recherche d'un joueur, demandes reçues, liste d'amis.
- [mobile/profil.md](mobile/profil.md) — carte étudiante du joueur, son statut et son compte.
- [mobile/style.md](mobile/style.md) — couleurs et polices communes.
