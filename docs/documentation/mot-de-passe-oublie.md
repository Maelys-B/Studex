# Mot de passe oublié

## Ce que ça fait

Un joueur qui a oublié son mot de passe en choisit un nouveau grâce à un lien reçu par mail. Une fois le mot de passe changé, toutes ses sessions ouvertes sont coupées.

1. **Demande** (`POST /api/auth/forgot-password`, corps `{ email }`) : depuis le lien « Mot de passe oublié ? » de la connexion. Si l'adresse correspond à un compte **dont l'adresse est confirmée**, un lien part par mail. La réponse est toujours la même : « Demande reçue. Si cette adresse correspond à un compte, un lien pour changer ton mot de passe vient de partir. »
2. **Lien** : il ouvre `/nouveau-mot-de-passe?token=…`, valable **1 h**, utilisable une seule fois. Une nouvelle demande remplace l'ancien lien. Au plus une demande par minute.
3. **Nouveau mot de passe** (`POST /api/auth/reset-password`, corps `{ token, newPassword }`) : le mot de passe doit respecter les mêmes règles qu'à l'inscription. Le serveur change le mot de passe, efface le lien et coupe toutes les sessions, dans une seule transaction. Erreurs : 400 `RESET_INVALID` (lien inconnu ou déjà utilisé), 400 `RESET_EXPIRED`, 400 si le mot de passe est trop faible.
4. **Après** : le joueur se reconnecte avec son nouveau mot de passe, sur chacun de ses appareils.

### Couper les sessions : `token_version`

Le token de connexion (JWT, 24 h) est vérifié sans base : sans rien de plus, un token volé resterait valable après le changement de mot de passe. D'où la colonne `users.token_version` :

- chaque token contient la version du compte au moment de la connexion (`signToken(userId, version)` dans `server/src/lib/token.ts`) ;
- chaque requête connectée la compare à celle en base (`sessionService.authenticate`, utilisé par `verifyToken` pour l'API et par le WebSocket au message `AUTH`) ;
- la réinitialisation augmente `token_version` : tous les tokens déjà donnés sont refusés (401).

Un token signé avant cette fonctionnalité, sans version, compte comme la version 0 : la mise à jour n'a déconnecté personne.

### Côté interface

- **Connexion** : lien « Mot de passe oublié ? » sous le champ mot de passe.
- **Formulaire de demande** (`ForgotPasswordForm`) : après l'envoi, panneau « Vérifie ta boîte mail » avec le message du serveur.
- **Page `/nouveau-mot-de-passe`** (`ResetPasswordPage`) : nouveau mot de passe saisi deux fois (vérifié identique avant l'envoi). Réussite : « Mot de passe changé », rappel de la déconnexion, bouton « Se connecter ». Lien inutilisable : erreur, « Refaire une demande » ou « Retour à la connexion ». La page s'affiche même si le joueur est connecté (quelqu'un qui pense son compte piraté doit pouvoir s'en servir) ; après le changement, la session locale est vidée.
- **Bouton pour afficher le mot de passe** (`PasswordInput` dans `src/features/ui`) : un œil dans les 6 champs mot de passe (connexion, inscription, nouveau mot de passe, profil). Masqué par défaut.

## Pourquoi c'est fait ainsi

- **Lien valable 1 h** (contre 24 h pour la confirmation d'adresse) : ce lien donne la main sur le compte, il doit vivre le moins longtemps possible.
- **Jeton haché** : la base ne garde que l'empreinte SHA-256 du jeton envoyé (32 octets aléatoires), comme pour la confirmation d'adresse. Une fuite de la base ne permet pas de changer le mot de passe d'un joueur.
- **Réponse identique** que le compte existe ou non : sinon on pourrait tester quelles adresses sont inscrites (règle 8, pas d'énumération).
- **Pas de lien pour un compte non confirmé** : il doit d'abord confirmer son adresse d'école. Sinon la réinitialisation contournerait la vérification étudiant (règle 9).
- **Toutes les sessions coupées** : si quelqu'un a volé une session, changer le mot de passe doit l'en chasser.
- **Une demande par minute** (règle 11, anti-abus) : la route ne doit pas servir à inonder une boîte mail.
- **Envoi en arrière-plan** : une panne du serveur mail ne fait pas échouer la demande ; seul le message d'erreur est journalisé, jamais l'adresse (règle 4).
- Décisions du 2026-12-24 dans `docs/DECISIONS.md`.

## Fichiers concernés

- `server/prisma/schema.prisma` : `User.token_version`, modèle `PasswordReset` ; migration `20261224000000_add_password_resets`.
- `server/src/services/auth/passwordResetLogic.ts` (+ test) : expiration, délai entre deux demandes, `isTokenCurrent`.
- `server/src/repositories/passwordReset.repository.ts`, `user.repository.ts` (`findTokenVersion`, `resetPassword`, `markEmailVerified` renvoie aussi la version).
- `server/src/services/auth/auth.service.ts` (`forgotPassword`, `resetPassword`), `passwordResetMail.ts` (texte du mail, `APP_URL`).
- `server/src/controllers/auth.controller.ts`, `routes/auth.routes.ts` : routes `forgot-password` et `reset-password`.
- `server/src/lib/token.ts` (`signToken`, `readToken` avec la version), `services/auth/session.service.ts`, `middleware/verifyToken.ts`, `index.ts`.
- `server/src/realtime/socketServer.ts` : l'authentification devient asynchrone ; les messages d'une connexion sont traités un par un, dans l'ordre d'arrivée, et une erreur sur un message ne bloque pas les suivants.
- `src/features/auth/` : `services/authService.ts` (`forgotPassword`, `resetPassword`), `components/LoginForm.tsx`, `ForgotPasswordForm.tsx`, `ResetPasswordPage.tsx`, style `auth-form__forgot`.
- `src/App.tsx` : page `/nouveau-mot-de-passe`, état `forgot` de l'écran de connexion.
- `src/features/ui/components/PasswordInput.tsx` et styles `password-input` dans `ui.css` ; utilisé dans `LoginForm`, `RegisterForm`, `ResetPasswordPage` et `profile/components/PasswordForm.tsx`.

## Tester en local

1. Connexion → « Mot de passe oublié ? » → adresse d'un compte de test (`joueur@studex.local`…).
2. Ouvrir le mail dans Mailpit (http://localhost:8025) et cliquer le lien.
3. Choisir un nouveau mot de passe, puis se connecter avec. Un onglet resté connecté avant le changement reçoit 401 à sa prochaine requête.

Les comptes de test reprennent leur mot de passe d'origine au prochain démarrage du serveur (`db:seed:dev`).

## Ce qui a changé

- 2026-12-24 : première version (demande, lien d'1 h, nouveau mot de passe, sessions coupées, bouton pour afficher le mot de passe).

## Points ouverts

- **Changer son mot de passe depuis le profil** ne coupe pas les autres sessions : seule la réinitialisation augmente `token_version`.
- **Une lecture en base par requête connectée** pour vérifier la version du token. Négligeable aujourd'hui ; à mettre en cache (Redis) si la charge augmente.
- **Limitation de débit** : seul le délai d'une minute par compte protège la demande ; pas de limite par adresse IP, comme le reste de l'API (section 9).
