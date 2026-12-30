# Connexion mobile

## Ce que ça fait

1. `login.tsx` envoie l'email et le mot de passe à `POST /api/auth/login` (`src/services/authApi.ts`), la même route que le site.
2. Le serveur renvoie un token valable 24 h. `src/services/tokenStorage.ts` le range dans `expo-secure-store`, chiffré par le téléphone. Le mot de passe n'est jamais gardé.
3. `src/context/SessionContext.tsx` dit au reste de l'application si le joueur est connecté. `app/_layout.tsx` n'affiche alors que les écrans permis (`Stack.Protected`).
4. Au lancement, le token rangé est relu : le joueur reste connecté après avoir fermé l'application.

## Pourquoi c'est fait ainsi

Le choix de l'écran selon la session est un confort d'affichage. La vraie protection reste le serveur, qui vérifie le token à chaque demande.

## Points ouverts

Déconnexion, session expirée et inscription restent à faire (issue #53). Pour l'instant, un token expiré laisse encore voir les onglets.
