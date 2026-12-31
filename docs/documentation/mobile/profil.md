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

Le formulaire (`components/profile/CardEditor.tsx`) sert à deux écrans :

- `app/create-card.tsx` : sans carte, ou avec une carte refusée, c'est le seul écran accessible, avec un bouton pour se déconnecter. Le reste du jeu s'ouvre après l'enregistrement, comme sur le site.
- `app/edit-card.tsx` : ouvert depuis le Profil pour modifier sa carte.

`needsCard` (`SessionContext`) choisit entre les deux, à la connexion et au lancement. Si le serveur ne répond pas à ce moment-là, le jeu s'affiche ; le serveur refuse de toute façon les boosters et la collection sans carte.

La carte reste visible en haut et change à chaque choix ; elle rétrécit quand le clavier est ouvert. Si le joueur a déjà une carte, ses choix sont repris.

| Fichier (dans `mobile/src/`) | Rôle |
| --- | --- |
| `services/cardForm.ts` | Les valeurs de départ et le passage du formulaire à la carte |
| `components/profile/AvatarPicker.tsx` | Pose, tenue, bouche, yeux et cheveux, dans l'ordre du site |
| `components/profile/TalentPicker.tsx` | Le choix du talent |
| `components/ui/ColorPicker.tsx` | La palette : carré de couleurs, barre de teintes et valeurs R, V, B |
| `services/colorConversion.ts` | Conversions entre code couleur, RVB et teinte |

## Enregistrer

| Action | Route |
| --- | --- |
| Créer | `POST /api/cards/mine`, avec le talent (obligatoire) |
| Modifier | `PUT /api/cards/mine` |
| Changer de talent sur une carte existante | `PATCH /api/cards/mine/talent`, envoyé dès le choix, sans repasser en validation |

Le serveur fait toutes les vérifications (longueurs, caractères, mots interdits) et l'écran affiche son message d'erreur. Après l'enregistrement, l'application ouvre le jeu (première création) ou revient au Profil, où la carte apparaît « En attente ». Une modification qui ne change rien garde le statut actuel.

L'écran prévient que la carte sera visible des autres joueurs (règle 10 de `CLAUDE.md`).

## Différences avec le site

- Les coins ne sont pas affichés : la vente de cartes n'existe pas dans l'application.
- La palette de couleurs est dessinée par l'application, car celle du navigateur n'existe pas dans React Native. Toutes les couleurs restent possibles, comme sur le site.
- Changer son pseudo ou son mot de passe se fait seulement sur le site.

## Point ouvert

- Les poses « Café » et « Ordinateur » n'ont pas encore d'images de tenue ni d'objet : l'avatar apparaît sans vêtements, comme sur le site. Les images ajoutées dans le dossier du site seront reprises à la prochaine construction de l'application.
