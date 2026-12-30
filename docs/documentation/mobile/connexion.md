# Connexion mobile

## Ce que ça fait

1. `login.tsx` envoie l'email et le mot de passe à `POST /api/auth/login` (`src/services/authApi.ts`), la même route que le site.
2. Le serveur renvoie un token valable 24 h. `src/services/tokenStorage.ts` le range dans `expo-secure-store`, chiffré par le téléphone. Le mot de passe n'est jamais gardé.
3. `src/context/SessionContext.tsx` dit au reste de l'application si le joueur est connecté. `app/_layout.tsx` n'affiche alors que les écrans permis (`Stack.Protected`).
4. Au lancement, le token rangé est relu puis vérifié avec `GET /api/auth/profile`, qui renvoie aussi le pseudo et les coins. L'écran de démarrage reste affiché pendant ce temps (5 secondes au plus).
5. « Se déconnecter », dans l'onglet Profil, efface le token du téléphone et ramène à la connexion.

| Réponse du serveur au lancement | Effet |
| --- | --- |
| Token valable | Onglets affichés |
| Token refusé (401) : expiré ou mot de passe changé | Token effacé, retour à la connexion |
| Serveur injoignable ou en erreur | Le joueur reste connecté, le profil propose « Réessayer » |

## Pourquoi c'est fait ainsi

Le choix de l'écran selon la session est un confort d'affichage. La vraie protection reste le serveur, qui vérifie le token à chaque demande.

**Rester connecté quand le serveur ne répond pas.** Une coupure de réseau ne dit rien sur le token : déconnecter obligerait à retaper son mot de passe à chaque fois.

## Points ouverts

- Inscription à faire (issue #53).
- La session est vérifiée au lancement et par « Réessayer ». Les prochains appels à l'API (collection, boosters, amis) devront aussi ramener à la connexion sur une réponse 401.
- Comme sur le site, la déconnexion efface le token du téléphone mais ne l'annule pas côté serveur : il expire au bout de 24 h.
