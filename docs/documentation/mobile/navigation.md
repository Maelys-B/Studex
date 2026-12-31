# Navigation mobile

## Ce que ça fait

La navigation utilise Expo Router : chaque fichier de `mobile/src/app/` est un écran, sauf les `_layout.tsx` qui servent de cadre.

| Fichier (dans `mobile/src/app/`) | Rôle |
| --- | --- |
| `_layout.tsx` | Cadre de toute l'application : choisit entre la connexion et les onglets |
| `login.tsx` | Connexion, visible seulement sans session |
| `register.tsx` | Inscription, visible seulement sans session |
| `(tabs)/_layout.tsx` | Barre d'onglets : noms, ordre, couleurs |
| `(tabs)/index.tsx` | Boosters, écran ouvert au lancement comme sur le site |
| `(tabs)/collection.tsx` | Collection : grille des cartes |
| `(tabs)/friends.tsx` | Amis |
| `(tabs)/profile.tsx` | Profil : pseudo, coins et déconnexion |

Le code qui n'est pas un écran reste hors de `app/` : `src/components/`, `src/services/` (appels à l'API), `src/context/` (état partagé par toute l'application) et `src/theme.ts` (couleurs reprises du site). L'alias `@/` désigne `mobile/src/`.
