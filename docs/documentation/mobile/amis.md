# Amis mobile

## Ce que ça fait

L'onglet Amis (`app/(tabs)/friends.tsx`) permet de chercher un joueur, de lui envoyer une demande, de répondre aux demandes reçues, de voir ses amis et d'en retirer un.

| Situation | Affichage |
| --- | --- |
| Premier chargement | Roue de chargement |
| Aucun ami, aucune demande ou aucun joueur trouvé | Message dans le panneau |
| Serveur injoignable ou en erreur | Message et « Réessayer » |
| Recherche refusée (trop courte, caractère interdit) | Message du serveur dans le panneau de recherche |
| Token refusé (401) | Retour à la connexion |

Les listes sont relues à chaque retour sur l'onglet, ou en tirant l'écran vers le bas.

## Les fichiers

| Fichier (dans `mobile/src/`) | Rôle |
| --- | --- |
| `services/friendApi.ts` | Appelle les routes `/api/friends`, les mêmes que le site |
| `hooks/useFriends.ts` | La logique des amis et des demandes reçues : chargement, accepter, refuser, retirer |
| `hooks/usePlayerSearch.ts` | La logique de la recherche : texte saisi, résultats, envoi d'une demande |
| `components/friends/PlayerSearch.tsx` | Le champ de recherche et les résultats |
| `components/friends/RequestList.tsx` | Les demandes reçues |
| `components/friends/FriendList.tsx` | La liste d'amis et la confirmation avant d'en retirer un |
| `components/friends/PlayerRow.tsx` | Une ligne de joueur, commune aux trois panneaux |

## La recherche

Le serveur cherche les pseudos qui commencent par le texte saisi et renvoie 10 joueurs au plus. Il fixe aussi les règles du texte (2 à 50 caractères) : l'application affiche son message au lieu de refaire la vérification.

Chaque résultat porte une relation, qui décide de ce qui s'affiche à droite du pseudo :

| `relation` | Affichage |
| --- | --- |
| `none` | Bouton « Ajouter » |
| `sent` | « Demande envoyée » |
| `received` | « Demande reçue » (on y répond dans le panneau du dessous) |
| `friends` | « Déjà ami » |

## Pourquoi c'est fait ainsi

- **Tout est relu après une action**, même si elle échoue : l'autre joueur a pu agir entre-temps. La recherche affichée est relancée aussi, pour que les relations restent justes.
- **Un double appui n'envoie qu'une action** (`busyRef`), et les boutons sont désactivés pendant l'envoi.
- **`Alert`**, la fenêtre de confirmation du téléphone, est fournie avec React Native : aucun paquet à ajouter.
- **`Button` a une taille `compact`** (44 de haut au lieu de 52) pour les lignes de joueur. 44 reste assez grand pour le doigt.

## Points ouverts

- **Bloquer et signaler un joueur** : absents de l'application, seulement sur le site, alors que la règle 7 de `CLAUDE.md` les demande partout où un joueur en voit un autre. Blocage reporté le 2027-01-02, voir `../../BACKLOG.md`.
- **« En ligne »** n'est pas affiché. Le serveur compte un joueur en ligne grâce à la connexion WebSocket du site, que l'application n'ouvre pas : un joueur sur téléphone n'apparaît donc jamais en ligne, même sur le site. Ouvrir cette connexion couperait celle du site pour le même compte, car le serveur n'en garde qu'une par joueur. Piste dans `../../BACKLOG.md`.
- **Échanges entre amis** : seulement sur le site.
