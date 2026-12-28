# Application mobile

## Ce que ça fait

Le dossier `mobile/` contient l'application Studex pour téléphone, faite avec Expo (React Native) et TypeScript strict. Pour l'instant elle affiche un écran provisoire : la navigation et l'adresse de l'API viennent ensuite (issue #52).

## Lancer l'application

```bash
cd mobile
npm install
npm start
```

Puis `a` pour ouvrir l'émulateur Android, ou le QR code avec l'application Expo Go sur un téléphone.

Vérifier les types : `npx tsc --noEmit`. Ajouter une dépendance : `npx expo install <paquet>`, qui choisit la version compatible avec Expo.

## Pourquoi c'est fait ainsi

**Un `package.json` séparé.** Expo impose ses versions de React et de TypeScript, différentes de celles du site. Séparer les deux évite qu'une mise à jour de l'un casse l'autre.

**`mobile/` exclu du site.** Le dossier est ignoré par ESLint à la racine (règles prévues pour Vite) et par l'image Docker du front, qui n'en a pas besoin.
