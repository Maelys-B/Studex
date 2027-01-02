# Vérification par e-mail d'école

## Ce que ça fait

Seul un étudiant peut créer un compte : il s'inscrit avec l'adresse fournie par son école, et le compte reste inutilisable tant qu'il n'a pas cliqué sur le lien reçu dans cette boîte.

1. **Inscription** (`POST /api/auth/register`) : le serveur extrait le domaine de l'adresse (`prenom.nom@etu.univ-exemple.fr` → `etu.univ-exemple.fr`) et cherche une école reconnue dans la table `school_domains`.
   - Domaine inconnu ou bloqué : refus 400, code `SCHOOL_NOT_RECOGNIZED`.
   - Domaine reconnu : le compte est créé non vérifié, un lien de confirmation part par mail, la réponse renvoie l'adresse et le nom de l'école. **Aucun token de connexion n'est donné.**
2. **Confirmation** (`POST /api/auth/verify-email`, corps `{ token }`) : le lien du mail ouvre `/verifier-email?token=…` sur le front, qui envoie le jeton au serveur. Si le jeton est bon et pas expiré, le compte passe vérifié, le jeton est effacé, et le serveur renvoie un token de connexion. Sinon : 400 `VERIFICATION_INVALID` ou `VERIFICATION_EXPIRED`.
3. **Connexion** (`POST /api/auth/login`) : un compte non vérifié reçoit 403 `EMAIL_NOT_VERIFIED`, seulement après un mot de passe correct.
4. **Renvoi du mail** (`POST /api/auth/resend-verification`, corps `{ email }`) : génère un nouveau lien (l'ancien ne marche plus), au plus un envoi par minute. La réponse est toujours la même, que le compte existe ou non.

5. **Profil** (`PATCH /api/profile`) : seul le pseudo se modifie. Une adresse envoyée est ignorée, et le formulaire « Mon compte » l'affiche en lecture seule.

### Côté interface

- **Inscription** : le champ s'appelle « Adresse e-mail de ton école ». Après l'envoi, le formulaire laisse place au panneau « Vérifie ta boîte mail » (adresse utilisée, délai de 24 h, rappel des indésirables), avec « Renvoyer le mail » et « Aller à la connexion ».
- **Connexion** : sur `EMAIL_NOT_VERIFIED`, le bouton « Renvoyer le mail » apparaît sous l'erreur, avec l'adresse déjà tapée.
- **Page `/verifier-email`** : ouverte par le lien du mail, elle envoie le jeton au serveur. Réussite : le joueur est connecté et arrive sur la création de sa carte, l'adresse redevient `/` pour retirer le jeton de la barre d'adresse. Échec (lien expiré, déjà utilisé, incomplet) : message d'erreur, champ pour recevoir un nouveau lien, bouton vers la connexion.
- Le front distingue les cas grâce au `code` des erreurs (`AuthError` dans `authService.ts`), pas au texte du message.
- Un `useRef` empêche le double appel du mode `StrictMode` de React en dev : sans lui, le second appel tomberait sur un lien déjà utilisé et afficherait une erreur après la réussite.
- `authService.ts` appelle `/api` en relatif, comme les autres services, au lieu de `http://localhost:3000/api` écrit en dur : le proxy de `vite.config.ts` fait le lien avec le serveur.

Les sous-domaines sont acceptés : `etu.univ-exemple.fr` passe si `univ-exemple.fr` est reconnu. Quand plusieurs niveaux sont connus, c'est le plus précis qui donne le nom de l'école. Un domaine **bloqué** refuse l'adresse, même si un domaine parent est accepté (`alumni.ecole.fr` bloqué l'emporte sur `ecole.fr` accepté), et refuse aussi tous ses propres sous-domaines.

## Pourquoi c'est fait ainsi

- **Règle 9 de `CLAUDE.md`** (section 5) : vérifier qu'un joueur est étudiant sans stocker de pièce d'identité. Seule l'école peut créer des adresses sur son domaine, et cliquer sur le lien prouve qu'on a accès à la boîte.
- **Une seule adresse** : l'adresse d'école sert aussi à se connecter, pas de deuxième champ (décision du 2026-12-21).
- **Aucun accès avant le clic** : sinon n'importe qui pourrait jouer avec l'adresse d'un autre en attendant.
- **Jeton haché** : le mail contient un jeton aléatoire de 32 octets ; la base ne garde que son empreinte SHA-256. Une fuite de la base ne permet pas de valider un compte à la place de quelqu'un.
- **Lien valable 24 h, un seul lien par compte** (`user_id` en clé primaire de `email_verifications`).
- **Réponses qui ne révèlent rien** : le renvoi répond toujours le même message, et la connexion ne dit « non vérifié » qu'après le bon mot de passe. Sinon on pourrait tester si une adresse a un compte (règle 8, pas d'énumération).
- **Une minute entre deux renvois** (règle 11, anti-abus) : sans ça, la route servirait à inonder une boîte mail.
- **Envoi du mail en arrière-plan** : une panne du serveur mail ne fait pas échouer l'inscription ; seul le message d'erreur est journalisé, jamais l'adresse (règle 4).
- **Adresse non modifiable** : sinon on s'inscrirait avec une adresse d'école avant de la remplacer par n'importe quelle autre, et la vérification ne servirait plus à rien.
- **Message du renvoi neutre** (« Nouveau lien demandé. Attends une minute entre deux envois. ») : vrai que le compte existe ou non.
- **Revérification annuelle** (décision du 2026-12-22) : une école peut laisser l'adresse active après le départ de l'élève, une vérification unique ne dit pas qui est encore étudiant. Pas encore codée (V3, avec le statut Diplômé).

## La liste des écoles : import de swot

### D'où elle vient

Une liste écrite à la main ne couvrait que quelques dizaines d'écoles. On utilise à la place [swot](https://github.com/JetBrains/swot), la liste open source que JetBrains utilise pour ses licences étudiantes : environ 27 000 établissements dans le monde, sous licence MIT (la notice est reprise en tête du fichier généré).

Dans swot, chaque école est un fichier texte dont le chemin, lu à l'envers, donne le domaine : `lib/domains/fr/univ-exemple.txt` → `univ-exemple.fr`, `lib/domains/fr/42exemple/student.txt` → `student.42exemple.fr`. La première ligne du fichier est le nom de l'école. Trois fichiers à part :

- `stoplist.txt` : domaines explicitement refusés (adresses d'anciens élèves, de personnel, organismes qui ne sont pas des écoles) ;
- `abused.txt` : domaines dont des adresses ont servi à des abus ;
- `tlds.txt` : extensions entières considérées comme académiques à l'étranger (`ac.za`…). **Ignoré** : Studex n'accepte que des écoles nommées une par une.

### Ce qui est bloqué

La table `school_domains` a une colonne `blocked` (migration `20261223000000_add_school_domain_blocked`). Sont importés **avec `blocked = 1`** :

- les domaines de `stoplist.txt` et `abused.txt` ;
- les **académies** (`ac-*.fr`, 32 dans swot). swot les accepte, car JetBrains donne aussi des licences aux enseignants, mais une adresse `ac-xxx.fr` est surtout celle d'un professeur ou d'un agent du rectorat. Les accepter laisserait des adultes créer une carte « étudiante » sur un jeu fréquenté par des jeunes (règle 1 de sécurité). Choix fait le 2026-12-23.

On les garde en base, marqués, plutôt que de les omettre : un sous-domaine bloqué doit pouvoir l'emporter sur son parent accepté, et un admin pourra lever un blocage sans toucher au script.

Résultat du premier import (swot 0.3.1) : 29 892 domaines, dont 26 148 acceptés et 3 744 bloqués.

### Comment l'import fonctionne

Le script `server/scripts/import-swot.ts` lit un dossier swot cloné et **génère** `server/db/school-domains.sql`, qui est commité. Ce fichier n'est pas écrit à la main et ne doit pas être modifié à la main.

- La logique pure (chemin → domaine, détection des académies, nom de l'école coupé à 150 caractères, échappement SQL, choix de qui est bloqué) est dans `server/src/services/auth/swotImportLogic.ts`, testée par `swotImportLogic.test.ts`. Le script ne fait que lire les fichiers et écrire le SQL.
- Chaque domaine est validé par la même fonction que les adresses saisies à l'inscription (`emailDomain`) ; un domaine invalide est ignoré.
- Le fichier est trié par domaine, en `INSERT` de 1 000 lignes, avec `ON DUPLICATE KEY UPDATE` : le rejouer met à jour les noms et les blocages sans créer de doublon.
- Dans le fichier, la troisième valeur de chaque ligne est `blocked` : `0` accepté, `1` bloqué. Chercher `, 1),` pour ne voir que les bloqués.
- `npm run db:seed` exécute `seed.sql` puis `school-domains.sql`, donc la liste arrive en base à chaque démarrage du conteneur serveur.

Pourquoi un fichier commité plutôt qu'un import direct en base : swot n'est pas dans le dépôt, le cloner et lire ses 27 000 fichiers à chaque démarrage prendrait plusieurs minutes et dépendrait de GitHub ; le fichier donne à tout le monde la même liste, hors ligne, et chaque mise à jour se relit dans le diff d'une PR.

### Mettre la liste à jour

Le fichier ne suit pas swot tout seul. Pour le rafraîchir :

```bash
git clone https://github.com/JetBrains/swot          # ou git pull dans une copie existante, hors du dépôt Studex
cd server && npm run db:import-swot -- <chemin du dossier swot>
```

Relire le diff de `server/db/school-domains.sql` (écoles ajoutées, bloquées), puis commiter. Une GitHub Action mensuelle qui ouvre cette PR est dans le backlog.

### En local

- Le seed de dev ajoute le domaine de test `studex.local` (« École de test Studex ») : s'inscrire avec `nom@studex.local` puis ouvrir le mail dans Mailpit (http://localhost:8025).
- Les comptes de test du seed de dev sont marqués vérifiés. La migration `20261222000000_add_email_verification` marque aussi vérifiés tous les comptes existants à son passage (uniquement des comptes de test à ce jour).

## Fichiers concernés

- `server/prisma/schema.prisma` : `User.email_verified`, modèles `EmailVerification` et `SchoolDomain`.
- Migrations `20261222000000_add_email_verification` (colonne, tables, contrainte `CHECK` sur le format du domaine) et `20261223000000_add_school_domain_blocked`.
- `server/src/services/auth/emailVerificationLogic.ts` (+ test) : domaine d'une adresse, domaines candidats, choix de l'école (`pickSchool`), hachage du jeton, expiration, délai de renvoi.
- `server/src/services/auth/swotImportLogic.ts` (+ test) et `server/scripts/import-swot.ts` : import de swot.
- `server/src/repositories/schoolDomain.repository.ts`, `emailVerification.repository.ts`, `user.repository.ts` (`findVerificationStatus`, `markEmailVerified`).
- `server/src/services/auth/auth.service.ts` : inscription, confirmation, renvoi, connexion refusée.
- `server/src/services/mail/verificationMail.ts` : texte du mail et lien (`APP_URL` dans `server/.env`).
- `server/src/controllers/auth.controller.ts`, `routes/auth.routes.ts` : routes `verify-email` et `resend-verification`.
- `server/src/controllers/profile.controller.ts`, `services/account/profile.service.ts` (`updateUsername`) : l'adresse ne se modifie plus.
- `src/features/auth/` : `services/authService.ts` (`AuthError`, `register`, `verifyEmail`, `resendVerification`), `components/RegisterForm.tsx`, `LoginForm.tsx`, `VerifyEmailPage.tsx`, `ResendVerificationButton.tsx`, styles `auth-form__info` et `auth-form__hint` dans `assets/AuthPage.css`.
- `src/App.tsx` : affiche `VerifyEmailPage` sur `/verifier-email` quand personne n'est connecté.
- `src/features/profile/` : adresse en lecture seule dans `ProfileForm.tsx`.
- `server/src/errors/HttpError.ts`, `middleware/errorHandler.ts` : champ `code` dans les erreurs, pour que le front distingue les cas.
- `server/db/school-domains.sql` (généré), `server/db/dev-seed.sql`, script `db:seed` de `server/package.json`.

## Ce qui a changé

- 2026-12-22 : tables, logique testée et repositories ; inscription sans token, confirmation par lien, renvoi, connexion refusée tant que l'adresse n'est pas confirmée.
- 2026-12-23 : la liste écrite à la main est remplacée par l'import de swot ; colonne `blocked` pour les domaines refusés et les académies.
- 2026-12-23 : interface (panneau après inscription, page du lien, bouton de renvoi) ; adresse non modifiable depuis le profil.

## Points ouverts

- **Changer d'adresse** (nouvelle école, adresse fermée) : impossible pour l'instant. À prévoir avec la revérification annuelle : nouvelle adresse confirmée par lien avant de remplacer l'ancienne.
- **Message de confirmation** : après le clic sur le lien, le joueur arrive directement sur la création de sa carte, sans message « adresse confirmée ».
- **En local, les mails arrivent dans Mailpit**, même envoyés à une vraie adresse. L'arrivée chez un vrai fournisseur (et hors indésirables) ne sera testée qu'avec le serveur d'envoi de production (Infra 2).
- **Élèves de BTS ou de prépa en lycée** : souvent sans autre adresse que celle de l'académie, donc refusés. Solution prévue : carte étudiante vérifiée à la main, image supprimée à la validation.
- **École absente de swot** : simple refus pour l'instant. À trancher : formulaire pour demander l'ajout, gestion des domaines par les admins.
- **Rejouer l'import** remet `blocked` à la valeur de swot (un blocage levé par un admin serait annulé), et les domaines retirés de swot restent en base. À revoir quand les admins pourront gérer la liste.
- **Domaines laxistes** : une école qui donne des adresses à ses anciens élèves ou à son personnel sur le même domaine laisse passer des non-étudiants. La revérification annuelle limite le problème.
- **Limitation de débit** : seul le renvoi du mail est limité ; l'inscription et la confirmation ne le sont pas, comme le reste de l'API (section 9).
