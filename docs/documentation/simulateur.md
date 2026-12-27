# Simulateur d'équilibrage

Outil réservé à l'équipe : il mesure la force des bots et des cartes de combat en les faisant jouer
avec le moteur du jeu. Il ne lit que les cartes de combat, aucune donnée de joueur.

## Interface web

```bash
docker compose up -d --build simulator        # ou docker compose up --watch
```

Puis ouvrir http://localhost:5174.

- **Cartes** : toutes les cartes de combat approuvées de la base, cochées par défaut. « Recharger les
  cartes » prend en compte un ajout.
- **Carte à l'essai** : une carte saisie dans la page, simulée sans être écrite en base. Avec une
  carte à l'essai, le classement rappelle le score de chaque carte sans elle.
- **Classement des cartes** (au moins 6 cartes), **Tournoi des bots**, **Combat pas à pas**.

Une simulation à la fois. Une carte à l'essai disparaît si on recharge la page.

### Comment c'est construit

| Service | Rôle |
| --- | --- |
| `simulator-api` | `server/src/simulator/`, port 3001 non publié. Séparé de l'API du jeu pour qu'un long calcul ne bloque pas les combats. |
| `simulator` | Page React (`simulator.html`, `src/simulator/`), port 5174 sur la machine seulement. Absente du build de production. |

L'outil n'a pas d'authentification : ne pas le publier ni l'ajouter à un compose de production.

## Dans le terminal

```bash
cd server && npm run simulate        # tournoi des bots, voir combat.md
cd server && npm run simulate:cards  # cartes et grille : <combats> <graine> <bot>
```

Avec les mêmes cartes, le même bot, le même nombre de combats et la même graine, le terminal et
l'interface donnent les mêmes scores.

## Lecture du score d'une carte

Les deux camps jouent avec le même bot. On ne compte que les combats où un seul deck contient la
carte ; le score est celui de ce deck (victoire 1, nul 0,5). 50 % = neutre. La carte compte même si
elle reste en réserve.

## Grille d'équilibrage resserrée : mesure du 2026-12-27

Bot Vétéran, 2000 combats par mesure, graine 1, les 12 cartes de combat du seed.

- **Respect** : aucune carte ne sort de la grille de `.claude/skills/carte/SKILL.md`.
- **Cartes** : de 42,6 % (Tombé dans les pommes, rare) à 55,4 % (Stack Overflow à la rescousse),
  contre 40,5 à 57,8 % avec l'ancienne grille.
- **Rareté**, entre des paquets fictifs construits au plafond de la grille (ancienne valeur entre
  parenthèses) :

| | Commune | Peu commune | Rare | Épique |
| --- | --- | --- | --- | --- |
| Peu commune | 61,7 % (80,1) | | | |
| Rare | 76,9 % (90,1) | 63,9 % (71,1) | | |
| Épique | 81,8 % (93,2) | 74,8 % (81,3) | 59,4 % (66,6) | |
| Légendaire | 89,9 % (97,7) | 83,3 % (87,0) | 74,9 % (78,8) | 65,5 % (69,0) |

- **Combinaisons**, au plafond rare (A = attaque, D = défense, chiffre = coût) : de 58,5 %
  (A1 + A2) à 39,4 % (A3 + D1). La grille ne limite pas les combinaisons.

Les paquets au plafond sont un cas extrême : les cartes réelles sont plus proches les unes des
autres.
