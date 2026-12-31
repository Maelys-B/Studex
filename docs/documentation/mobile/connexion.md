# Connexion et inscription mobile

## La connexion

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

Pendant l'utilisation, un écran appelle l'API à travers `withToken` (`SessionContext.tsx`) : il fournit le token et, si le serveur le refuse (401), efface la session et ramène à la connexion. `src/services/api.ts` contient le code commun à tous les appels (adresse, délai de 5 secondes, erreurs).

## L'inscription

1. `register.tsx` envoie l'adresse d'école, le mot de passe et le pseudo à `POST /api/auth/register`, la même route que le site. Le serveur fait toutes les vérifications (école reconnue, règles du mot de passe, mots interdits) et l'écran affiche son message d'erreur.
2. Le serveur ne renvoie pas de token : le joueur n'est pas connecté. L'écran affiche « Vérifie ta boîte mail ».
3. Le joueur ouvre le lien reçu par mail (valable 24 h), qui mène au site, puis se connecte dans l'application.
4. « Renvoyer le mail » appelle `POST /api/auth/resend-verification`. Le bouton apparaît après l'inscription, et sur la connexion quand le serveur refuse avec le code `EMAIL_NOT_VERIFIED`.

En local, le mail arrive dans Mailpit (http://localhost:8025). Son lien pointe vers `localhost` : il s'ouvre sur le PC, pas sur le téléphone.

## Composants partagés

| Fichier (dans `mobile/src/components/`) | Rôle |
| --- | --- |
| `auth/AuthScreen.tsx` | Fond, titre et gestion du clavier des deux écrans |
| `ui/Message.tsx` | Encadré d'information ou d'erreur |
| `auth/ResendVerificationButton.tsx` | Bouton « Renvoyer le mail » et sa réponse |

## Pourquoi c'est fait ainsi

Le choix de l'écran selon la session est un confort d'affichage. La vraie protection reste le serveur, qui vérifie le token à chaque demande.

**Rester connecté quand le serveur ne répond pas.** Une coupure de réseau ne dit rien sur le token : déconnecter obligerait à retaper son mot de passe à chaque fois.

## Points ouverts

- « Mot de passe oublié » n'existe que sur le site.
- Le lien de confirmation ouvre le site, pas l'application.
- Comme sur le site, la déconnexion efface le token du téléphone mais ne l'annule pas côté serveur : il expire au bout de 24 h.
