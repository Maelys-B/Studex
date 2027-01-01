# Boosters mobile

## Ce que ça fait

L'onglet Boosters (`app/(tabs)/index.tsx`) affiche le nombre de boosters disponibles et le temps avant le prochain. Toucher le booster l'ouvre, puis les 5 cartes se découvrent une par une.

| Situation | Affichage |
| --- | --- |
| Premier chargement | Roue de chargement |
| Stock plein | Pas de compte à rebours |
| Plus de booster | Booster estompé, qui ne réagit plus, et message |
| Serveur injoignable ou en erreur | Message et « Actualiser » |
| Token refusé (401) | Retour à la connexion |

## Les fichiers

| Fichier (dans `mobile/src/`) | Rôle |
| --- | --- |
| `services/boosterApi.ts` | Appelle `GET /api/boosters` (stock) et `POST /api/boosters/open` (ouverture), les mêmes routes que le site |
| `hooks/useBooster.ts` | La logique : stock, compte à rebours, ouverture, cartes obtenues |
| `components/boosters/BoosterStock.tsx` | Le booster à toucher, le stock et le temps restant |
| `components/boosters/BoosterReveal.tsx` | Les cartes obtenues et le passage de l'une à l'autre |
| `components/boosters/CardDiscovery.tsx` | La découverte lente de la carte étudiante |

## Le stock et le temps restant

Le serveur est la seule autorité : il compte les boosters et tire les cartes. L'application n'envoie que son token.

- Le compte à rebours suit l'heure du serveur (`serverNow`) : un téléphone mal réglé affiche quand même le bon temps.
- Le stock est relu à chaque retour sur l'onglet et quand le prochain booster est prêt.
- Un 409 veut dire « plus de booster » : `openBooster` renvoie `null` et le stock est relu, sans message d'erreur.
- Un double appui n'ouvre qu'un booster (`openingRef`).
- Si l'ouverture échoue, le stock est relu : le serveur a pu ouvrir le booster sans que la réponse arrive. Les cartes sont alors dans la collection.

## La découverte des cartes

L'ordre est toujours le même : 3 cartes de collection, 1 de combat, puis la carte étudiante.

- Glisser vers la gauche montre la carte suivante, vers la droite la précédente. Un geste trop court ramène la carte à sa place.
- Glisser après la dernière carte ramène au stock.
- La carte étudiante arrive de dos, tremble, puis se retourne lentement. On ne peut pas glisser pendant ce temps, et sa rareté reste cachée jusqu'à la fin. Elle ne se rejoue pas si on revient dessus.

Les durées sont des constantes en haut de `BoosterReveal.tsx` et de `CardDiscovery.tsx`.

Si le téléphone est réglé pour réduire les animations, elles sont presque instantanées. Un lecteur d'écran peut changer de carte sans glisser (`accessibilityActions`).

## Pourquoi c'est fait ainsi

- **`Animated` et `PanResponder`** sont fournis avec React Native : aucun paquet à ajouter.
- **Le dos de carte** est une copie de celui des combats du site (`mobile/assets/card-back.webp`), car `metro.config.js` ne donne pas accès à ce dossier. Si le dessin change sur le site, il faut recopier le fichier.

## Points ouverts

- La vidéo d'ouverture du site n'est pas reprise.
- Signaler une carte étudiante obtenue : absent, comme dans le reste de l'application (voir `collection.md`).
