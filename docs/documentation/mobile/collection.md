# Collection mobile

## Ce que ça fait

L'onglet Collection (`app/(tabs)/collection.tsx`) affiche les cartes du joueur, deux par rangée, avec la couleur de leur rareté et leur quantité. Il appelle `GET /api/collection` (`src/services/collectionApi.ts`), la même route que le site.

| Situation | Affichage |
| --- | --- |
| Premier chargement | Roue de chargement |
| Aucune carte | Message qui invite à ouvrir un booster |
| Serveur injoignable ou en erreur | Message et « Réessayer » ; les cartes déjà chargées restent visibles |
| Pas de carte étudiante, ou carte refusée (403) | Message qui invite à la créer ou à la modifier sur le site |
| Token refusé (401) | Retour à la connexion |

La liste se recharge à chaque retour sur l'onglet, et en la tirant vers le bas.

## Les cartes

| Fichier (dans `mobile/src/`) | Rôle |
| --- | --- |
| `components/CollectionItem.tsx` | Une case de la grille : la carte et sa quantité |
| `components/CardView.tsx` | Les trois modèles de carte : collection, combat, étudiant |
| `components/AvatarView.tsx` | L'avatar d'une carte étudiante, fait d'images superposées |
| `services/cardImages.ts` | Trouve une image à partir du nom donné par l'API |

Les tailles d'une carte sont calculées à partir de sa largeur : le même composant servira en petit dans la grille et en grand dans le détail. Comme sur le site, la description et les attaques n'apparaissent pas dans la grille.

La quantité s'affiche à partir de 2 exemplaires, comme sur le site. Elle dépasse du coin en haut à droite pour ne cacher ni les PV d'une carte de combat, ni le numéro d'une carte de collection.

Sur une carte étudiante, le nom et le slogan sont en blanc dans un bandeau en bas de la carte. Son fond est le bas du dessin rendu flou (`blurRadius`), sous un voile sombre : ils restent lisibles quels que soient la couleur et l'avatar choisis par le joueur. Au-delà de deux lignes, le slogan est coupé par « … » dans la grille. Le site, lui, les écrit en blanc en haut de la carte.

## Les images

L'API donne seulement le nom d'une image (`battle_20.webp`). Les fichiers restent dans le dossier du site (`src/features/boosters/assets` et `src/features/creation-card/assets`) : `metro.config.js` permet à Expo de les lire. Une nouvelle carte ne s'ajoute donc qu'une fois, sans liste à compléter.

Les images sont incluses dans l'application au moment où elle est construite. Une nouvelle carte demande donc une nouvelle version de l'application ; d'ici là, elle s'affiche sans son dessin. Si un dossier d'images du site est déplacé, il faut corriger `metro.config.js` et `cardImages.ts`.

## Pourquoi c'est fait ainsi

- **`FlatList`** ne construit que les cartes visibles à l'écran : la liste reste fluide avec une grande collection.
- **Une case par carte et par rareté** : une même carte peut être possédée en plusieurs raretés.

## Points ouverts

- Détail et signalement d'une carte : étape suivante de l'issue #54.
- La couleur de peau de l'avatar utilise `mixBlendMode`, à vérifier sur les vieux téléphones Android : s'il n'est pas géré, les traits du corps disparaissent.
- La construction de l'application hors d'Expo Go (EAS) devra inclure le dossier du site, pas seulement `mobile/`.
- Vendre et faire évoluer une carte : seulement sur le site.
