# Application mobile

## Ce que ça fait

Le dossier `mobile/` contient l'application Studex pour téléphone, faite avec Expo (React Native) et TypeScript strict. Elle a trois onglets (Collection, Boosters, Amis) avec des écrans provisoires. L'onglet Collection indique si le serveur est joignable.

## Lancer l'application

```bash
cd mobile
npm install
npm start
```

Puis `a` pour ouvrir l'émulateur Android, ou le QR code avec l'application Expo Go sur un téléphone.

Vérifier les types : `npx tsc --noEmit`. Ajouter une dépendance : `npx expo install <paquet>`, qui choisit la version compatible avec Expo.

## Joindre l'API depuis un téléphone

Le site passe par le proxy de Vite, qui n'existe pas sur téléphone : l'application a besoin de l'adresse complète de l'API.

1. Dans le `.env` à la racine, mettre `API_HOST=0.0.0.0`, puis relancer `docker compose up --watch`. Par défaut (`127.0.0.1`), seul le PC peut joindre l'API.
2. Copier `mobile/.env.example` en `mobile/.env` et y mettre l'adresse IP du PC sur le Wi-Fi (`ipconfig`). L'émulateur Android utilise `http://10.0.2.2:3000`, sans changer `API_HOST`.
3. Vérifier en ouvrant `http://<IP du PC>:3000/api/health` dans le navigateur du téléphone.

`mobile/src/config.ts` lit cette adresse et la donne au reste de l'application (`API_URL`). Si elle manque, une erreur claire s'affiche.

N'ouvrir l'API au Wi-Fi que sur un réseau de confiance : les autres appareils du réseau peuvent alors la joindre aussi. MySQL et Redis restent fermés. Une variable `EXPO_PUBLIC_` est lisible dans l'application publiée : ne jamais y mettre de secret.

### État du serveur

Au lancement, l'onglet Collection appelle `/api/health` (`src/services/healthApi.ts`) et affiche « Serveur joignable » ou « Serveur injoignable » avec un bouton « Réessayer » (`src/components/ServerStatus.tsx`). Sans réponse au bout de 5 secondes, le serveur est considéré comme injoignable. Cet affichage est provisoire : il laissera la place à la vraie collection (issue #54).

## Navigation

La navigation utilise Expo Router : chaque fichier de `mobile/src/app/` est un écran, sauf les `_layout.tsx` qui servent de cadre.

| Fichier (dans `mobile/src/app/`) | Rôle |
| --- | --- |
| `_layout.tsx` | Cadre de toute l'application |
| `(tabs)/_layout.tsx` | Barre d'onglets : noms, ordre, couleurs |
| `(tabs)/index.tsx` | Collection, écran ouvert au lancement |
| `(tabs)/boosters.tsx` | Boosters |
| `(tabs)/friends.tsx` | Amis |

Le code qui n'est pas un écran reste hors de `app/` : `src/components/`, `src/services/` (appels à l'API) et `src/theme.ts` (couleurs reprises du site). L'alias `@/` désigne `mobile/src/`.

## Pourquoi c'est fait ainsi

**`react-dom` fixé à la version de `react`.** L'application ne s'en sert pas directement, mais Expo Router l'entraîne. Sans version fixée, npm en prend une plus récente que `react` et une installation neuve échoue. Les deux versions doivent rester identiques.

**Un `package.json` séparé.** Expo impose ses versions de React et de TypeScript, différentes de celles du site. Séparer les deux évite qu'une mise à jour de l'un casse l'autre.

**`mobile/` exclu du site.** Le dossier est ignoré par ESLint à la racine (règles prévues pour Vite) et par l'image Docker du front, qui n'en a pas besoin.
