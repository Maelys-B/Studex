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

## Différences avec le site

- Les coins ne sont pas affichés : la vente de cartes n'existe pas dans l'application.
- Changer son pseudo ou son mot de passe se fait seulement sur le site.
