# Style mobile

## Ce que ça fait

`mobile/src/theme.ts` regroupe les couleurs et les polices reprises du site. Un écran ou un composant les utilise au lieu d'écrire ses propres valeurs.

| Nom dans `fonts` | Police | Usage |
| --- | --- | --- |
| `title` | Baloo 2, très gras | Grands titres (« Studex ») |
| `body` | Rubik, normal | Texte courant, champs |
| `semiBold` | Rubik, demi-gras | Liens, onglets |
| `bold` | Rubik, gras | Boutons, titres de panneaux, erreurs |
| `black` | Rubik, très gras | Nom sur une carte étudiante |
| `handwritten` | Caveat Brush | Nom sur une carte de collection |

`app/_layout.tsx` charge ces polices au lancement avec `useFonts`. Aucun écran n'est construit avant qu'elles soient prêtes et que la session soit vérifiée : sinon, le téléphone risque de mesurer un texte avec une police et de le dessiner avec une autre, ce qui coupe des lettres. Si le chargement échoue, l'application s'ouvre quand même avec la police du téléphone.

## Éléments repris du site

| Fichier (dans `mobile/src/components/`) | Ce qu'il reprend |
| --- | --- |
| `ui/ScreenBackground.tsx` | Fond à vagues, derrière la connexion, l'inscription et tous les onglets |
| `auth/AuthScreen.tsx` | Titre « Studex » avec son ombre et image du booster |
| `ui/Panel.tsx` | Panneau à double cadre, avec son ombre |

Les images sont des copies dans `mobile/assets/`. `background.webp` contient déjà l'assombrissement que le site ajoute en CSS, car tous les téléphones ne gèrent pas les filtres. Si le site change une de ces images, il faut refaire la copie.

## Règles

- **Mettre `fontFamily` sur chaque texte.** Contrairement au CSS du site, un `<Text>` n'hérite pas de la police de l'écran, seulement de celle d'un `<Text>` qui l'entoure.
- **Ne pas utiliser `fontWeight`.** Chaque graisse est un fichier à part : pour du gras, on choisit `fonts.bold`. Les deux ensemble risquent d'être mal affichés sur certains téléphones.
- **Ajouter une graisse** : l'importer dans `app/_layout.tsx`, la passer à `useFonts`, puis lui donner un nom dans `theme.ts`.

## Pourquoi c'est fait ainsi

Les fichiers des polices font partie de l'application (paquets `@expo-google-fonts`, licence OFL). Le téléphone ne les demande donc pas à Google, et elles marchent sans réseau.

## Points ouverts

- Icônes des panneaux et œil du mot de passe : ce sont des SVG sur le site, il faudrait `react-native-svg`.
- Le site fait défiler des cartes à la place du booster : possible quand le composant de carte existera sur mobile (issue #54).
