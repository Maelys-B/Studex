# Collection mobile

## Ce que ça fait

L'onglet Collection (`app/(tabs)/collection.tsx`) affiche les cartes du joueur, deux par rangée, avec la couleur de leur rareté et leur quantité. Il appelle `GET /api/collection` (`src/services/collectionApi.ts`), la même route que le site.

| Situation | Affichage |
| --- | --- |
| Premier chargement | Roue de chargement |
| Aucune carte | Message qui invite à ouvrir un booster |
| Aucun résultat avec les filtres | Message et « Effacer les filtres » |
| Serveur injoignable ou en erreur | Message et « Réessayer » ; les cartes déjà chargées restent visibles |
| Pas de carte étudiante, ou carte refusée (403) | Message qui invite à la créer ou à la modifier sur le site |
| Token refusé (401) | Retour à la connexion |

La liste se recharge à chaque retour sur l'onglet, et en la tirant vers le bas.

## Recherche, filtres et tri

Au-dessus de la grille : recherche par nom (sans tenir compte des accents ni des majuscules), filtre par type, filtre par rareté, et tri (plus récentes, plus anciennes, rareté, quantité). Les filtres s'additionnent. Les raretés sont des lettres (C, PC, R, É, L) ; toucher une seconde fois la rareté choisie l'enlève. Le site n'a que le type et le tri.

| Fichier (dans `mobile/src/`) | Rôle |
| --- | --- |
| `services/collectionFilters.ts` | Calcule les cartes à afficher, sans rien dessiner |
| `components/collection/CollectionFilterBar.tsx` | La recherche, les deux menus (type et tri) et les boutons de rareté |
| `components/ui/SelectMenu.tsx` | Un menu qui s'ouvre pour choisir une seule valeur |

Tout se fait dans l'application, sans appel au serveur : la liste complète est déjà chargée. Les choix sont gardés en changeant d'onglet, mais pas à la fermeture de l'application.

## Les cartes

| Fichier (dans `mobile/src/`) | Rôle |
| --- | --- |
| `components/collection/CollectionItem.tsx` | Une case de la grille : la carte et sa quantité |
| `components/cards/CardDetail.tsx` | La carte ouverte en grand, sa rareté et le nombre d'exemplaires |
| `components/cards/CardView.tsx` | Choisit le bon modèle selon le type de la carte |
| `components/cards/CollectionCard.tsx`, `BattleCard.tsx`, `StudentCard.tsx` | Un fichier par modèle |
| `components/cards/cardStyles.ts` | Les styles et les props communs aux modèles |
| `components/cards/AvatarView.tsx` | L'avatar d'une carte étudiante, fait d'images superposées |
| `services/cardImages.ts` | Trouve une image à partir du nom donné par l'API |
| `labels.ts` | Les noms français des raretés |

Les tailles d'une carte sont calculées à partir de sa largeur : le même composant sert en petit dans la grille et en grand dans le détail. Comme sur le site, la description et les attaques n'apparaissent pas dans la grille.

La quantité s'affiche à partir de 2 exemplaires, comme sur le site. Elle est posée en haut à droite de la carte, et sous les PV pour une carte de combat.

Sur une carte étudiante, le nom et le slogan sont en blanc dans un bandeau en bas de la carte. Son fond est le bas du dessin rendu flou (`blurRadius`), sous un voile sombre : ils restent lisibles quels que soient la couleur et l'avatar choisis par le joueur. Au-delà de deux lignes, le slogan est coupé par « … » dans la grille. Le site, lui, les écrit en blanc en haut de la carte.

## Le détail d'une carte

Toucher une carte l'ouvre en grand par-dessus la grille, avec sa rareté et le nombre d'exemplaires en dessous. En grand (`large` dans `CardView`), les trois types reprennent le modèle complet du site : description dans la carte de collection, attaques dans la carte de combat (coût en cafés, dégâts ou bouclier), nom et slogan entier en haut de la carte étudiante, sans le bandeau flou de la grille. Aucun appel au serveur : la liste contient déjà tout. On ferme avec la croix ou le bouton retour d'Android (`onRequestClose` de `Modal`).

## Les images

L'API donne seulement le nom d'une image (`battle_20.webp`). Les fichiers restent dans le dossier du site (`src/features/boosters/assets` et `src/features/creation-card/assets`) : `metro.config.js` permet à Expo de les lire. Une nouvelle carte ne s'ajoute donc qu'une fois, sans liste à compléter.

Les images sont incluses dans l'application au moment où elle est construite. Une nouvelle carte demande donc une nouvelle version de l'application ; d'ici là, elle s'affiche sans son dessin. Si un dossier d'images du site est déplacé, il faut corriger `metro.config.js` et `cardImages.ts`.

## Pourquoi c'est fait ainsi

- **`FlatList`** ne construit que les cartes visibles à l'écran : la liste reste fluide avec une grande collection.
- **Une case par carte et par rareté** : une même carte peut être possédée en plusieurs raretés.

## Points ouverts

- Signaler une carte : absent de l'application, seulement sur le site. La règle 7 de `CLAUDE.md` demande un signalement partout où un joueur voit le contenu d'un autre : à ajouter avant une ouverture à de vrais joueurs.
- La couleur de peau de l'avatar utilise `mixBlendMode`, à vérifier sur les vieux téléphones Android : s'il n'est pas géré, les traits du corps disparaissent.
- La construction de l'application hors d'Expo Go (EAS) devra inclure le dossier du site, pas seulement `mobile/`.
- Vendre et faire évoluer une carte : seulement sur le site.
