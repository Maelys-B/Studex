# Collection mobile

## Ce que ça fait

L'onglet Collection (`app/(tabs)/collection.tsx`) affiche les cartes du joueur avec leur nom, leur rareté et leur quantité. Il appelle `GET /api/collection` (`src/services/collectionApi.ts`), la même route que le site.

| Situation | Affichage |
| --- | --- |
| Premier chargement | Roue de chargement |
| Aucune carte | Message qui invite à ouvrir un booster |
| Serveur injoignable ou en erreur | Message et « Réessayer » ; les cartes déjà chargées restent visibles |
| Pas de carte étudiante, ou carte refusée (403) | Message qui invite à la créer ou à la modifier sur le site |
| Token refusé (401) | Retour à la connexion |

La liste se recharge à chaque retour sur l'onglet, et en la tirant vers le bas.

## Pourquoi c'est fait ainsi

- **`FlatList`** ne construit que les cartes visibles à l'écran : la liste reste fluide avec une grande collection.
- **Une ligne par carte et par rareté** : une même carte peut être possédée en plusieurs raretés.

## Points ouverts

- Visuel des cartes, détail et signalement : étapes suivantes de l'issue #54.
- Vendre et faire évoluer une carte : seulement sur le site.
