# CORS : sites autorisés à appeler l'API

## Ce que ça fait

Un navigateur n'autorise le JavaScript d'un autre site à lire les réponses de l'API que si ce site est dans la liste du serveur. Pour un site inconnu, l'en-tête `Access-Control-Allow-Origin` est absent et le navigateur bloque la lecture.

La liste vient de deux variables de `server/.env` :

| Variable | Rôle |
| --- | --- |
| `APP_URL` | Adresse du site, déjà utilisée pour les liens des mails |
| `CORS_ORIGINS` | Facultative : autres adresses, séparées par des virgules (Expo web : `http://localhost:8081`) |

Après un changement de `.env`, recréer le conteneur : `docker compose up -d server` (`restart` garde les anciennes variables).

## Qui est concerné

- **Site** : non, il appelle `/api` sur sa propre adresse et le proxy Vite transmet. Il marche même sans `APP_URL`.
- **Application iOS et Android** : non, ce n'est pas un navigateur.
- **Expo web** (`expo start --web`) : oui, son adresse doit être dans `CORS_ORIGINS`.

## Pourquoi c'est fait ainsi

- **Adresses dans le `.env`** : elles changent entre le local et la production.
- **Adresses normalisées** : un `/` final empêcherait la correspondance avec l'origine envoyée par le navigateur. Une adresse invalide arrête le serveur au démarrage.
- **Liste vide = aucun autre site autorisé** : un oubli bloque au lieu d'ouvrir.
- **WebSocket non concerné** : CORS ne s'applique pas à `/ws`. Le token est envoyé dans le message `AUTH`, pas dans un cookie, donc un autre site ne peut pas se connecter à la place du joueur.

CORS ne protège que dans un navigateur : `curl` ou un robot l'ignorent. Il ne remplace ni `verifyToken` ni une limitation de débit.

## Vérifier

```powershell
curl.exe -i -H "Origin: http://localhost:5173" http://localhost:3000/api/health
curl.exe -i -H "Origin: http://evil.example" http://localhost:3000/api/health
```

Les deux répondent 200. Seule la première contient `Access-Control-Allow-Origin`.

## Fichiers concernés

- `server/src/lib/allowedOrigins.ts` : lecture de la liste, testée dans `allowedOrigins.test.ts`.
- `server/src/index.ts` : branchement de `cors`.
- `server/.env.example` : modèle des variables.

## Points ouverts

- Limitation de débit sur l'API HTTP : absente.
