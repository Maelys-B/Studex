# Profil mobile

## Ce que ça fait

L'onglet Profil (`app/(tabs)/profile.tsx`) montre la carte étudiante du joueur avec son statut, son pseudo et le bouton de déconnexion.

La carte vient de `GET /api/cards/mine` (`src/services/myCardApi.ts`), rechargée à chaque retour sur l'onglet : le statut change dès qu'un administrateur valide ou refuse la carte.

| Situation | Affichage |
| --- | --- |
| Carte en attente, validée ou refusée | La carte en grand et son statut |
| Pas de carte (404) | Message qui invite à la créer |
| Serveur injoignable | Message et « Réessayer » ; la carte déjà chargée reste visible |

`components/profile/MyCardPanel.tsx` s'occupe de la carte, l'écran s'occupe du compte.

## Composer sa carte

L'écran `app/edit-card.tsx` s'ouvre depuis le Profil. La carte reste visible en haut et change à chaque choix ; elle rétrécit quand le clavier est ouvert. Si le joueur a déjà une carte, ses choix sont repris.

| Fichier (dans `mobile/src/`) | Rôle |
| --- | --- |
| `services/cardForm.ts` | Les valeurs de départ et le passage du formulaire à la carte |
| `components/profile/AvatarPicker.tsx` | Pose, tenue, bouche, yeux et cheveux, dans l'ordre du site |
| `components/ui/ColorPicker.tsx` | La palette : carré de couleurs, barre de teintes et valeurs R, V, B |
| `services/colorConversion.ts` | Conversions entre code couleur, RVB et teinte |

## Différences avec le site

- Les coins ne sont pas affichés : la vente de cartes n'existe pas dans l'application.
- La palette de couleurs est dessinée par l'application, car celle du navigateur n'existe pas dans React Native. Toutes les couleurs restent possibles, comme sur le site.
- Changer son pseudo ou son mot de passe se fait seulement sur le site.

## Point ouvert

- Les poses « Café » et « Ordinateur » n'ont pas encore d'images de tenue ni d'objet : l'avatar apparaît sans vêtements, comme sur le site. Les images ajoutées dans le dossier du site seront reprises à la prochaine construction de l'application.
