# Navigation mobile

## Ce que ça fait

La navigation utilise Expo Router : chaque fichier de `mobile/src/app/` est un écran, sauf les `_layout.tsx` qui servent de cadre.

| Fichier (dans `mobile/src/app/`) | Rôle |
| --- | --- |
| `_layout.tsx` | Cadre de toute l'application : choisit entre la connexion et les onglets |
| `login.tsx` | Connexion, visible seulement sans session |
| `register.tsx` | Inscription, visible seulement sans session |
| `create-card.tsx` | Création obligatoire de sa carte : seul écran visible tant que le joueur n'a pas de carte, ou si elle est refusée |
| `edit-card.tsx` | Composer sa carte, ouvert depuis le Profil par-dessus les onglets |
| `(tabs)/_layout.tsx` | Barre d'onglets : noms, ordre, couleurs |
| `(tabs)/index.tsx` | Boosters : stock, ouverture et cartes obtenues ; écran ouvert au lancement comme sur le site |
| `(tabs)/collection.tsx` | Collection : grille des cartes |
| `(tabs)/friends.tsx` | Amis : recherche, demandes reçues et liste d'amis |
| `(tabs)/profile.tsx` | Profil : sa carte et son statut, pseudo et déconnexion |

Le code qui n'est pas un écran reste hors de `app/` : `src/components/`, `src/services/` (appels à l'API et stockage du token), `src/utils/` (fonctions qui calculent ou préparent des données, sans appel à l'API), `src/context/` (état partagé par toute l'application), `src/hooks/` (logique d'un écran) et `src/theme.ts` (couleurs reprises du site). L'alias `@/` désigne `mobile/src/`, et `@shared/` désigne `server/src/shared/` : on n'en importe que des types (`import type`), comme le fait `src/types.ts`.

Les composants sont rangés par sujet dans `src/components/` :

| Dossier | Contenu |
| --- | --- |
| `ui/` | Réutilisable partout : boutons, champs, messages, menus, fond |
| `cards/` | Dessiner une carte, en petit ou en grand |
| `collection/` | Seulement l'onglet Collection |
| `boosters/` | Seulement l'onglet Boosters |
| `friends/` | Seulement l'onglet Amis |
| `auth/` | Connexion et inscription |
| `profile/` | Seulement l'onglet Profil |

Un composant qui ne sert qu'à un sujet va dans le dossier de ce sujet ; s'il sert partout, il va dans `ui/`.
