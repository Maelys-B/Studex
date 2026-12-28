# Application mobile

## Ce que ça fait

Le dossier `mobile/` contient l'application Studex pour téléphone, faite avec Expo (React Native) et TypeScript strict. Elle a trois onglets (Collection, Boosters, Amis) avec des écrans provisoires. L'adresse de l'API vient ensuite (issue #52).

## Lancer l'application

```bash
cd mobile
npm install
npm start
```

Puis `a` pour ouvrir l'émulateur Android, ou le QR code avec l'application Expo Go sur un téléphone.

Vérifier les types : `npx tsc --noEmit`. Ajouter une dépendance : `npx expo install <paquet>`, qui choisit la version compatible avec Expo.

## Navigation

La navigation utilise Expo Router : chaque fichier de `mobile/src/app/` est un écran, sauf les `_layout.tsx` qui servent de cadre.

| Fichier (dans `mobile/src/app/`) | Rôle |
| --- | --- |
| `_layout.tsx` | Cadre de toute l'application |
| `(tabs)/_layout.tsx` | Barre d'onglets : noms, ordre, couleurs |
| `(tabs)/index.tsx` | Collection, écran ouvert au lancement |
| `(tabs)/boosters.tsx` | Boosters |
| `(tabs)/friends.tsx` | Amis |

Le code qui n'est pas un écran reste hors de `app/` : `src/components/` et `src/theme.ts` (couleurs reprises du site). L'alias `@/` désigne `mobile/src/`.

## Pourquoi c'est fait ainsi

**`react-dom` fixé à la version de `react`.** L'application ne s'en sert pas directement, mais Expo Router l'entraîne. Sans version fixée, npm en prend une plus récente que `react` et une installation neuve échoue. Les deux versions doivent rester identiques.

**Un `package.json` séparé.** Expo impose ses versions de React et de TypeScript, différentes de celles du site. Séparer les deux évite qu'une mise à jour de l'un casse l'autre.

**`mobile/` exclu du site.** Le dossier est ignoré par ESLint à la racine (règles prévues pour Vite) et par l'image Docker du front, qui n'en a pas besoin.
