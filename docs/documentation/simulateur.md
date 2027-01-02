# Simulateur d'équilibrage

Outil réservé à l'équipe : il mesure la force des bots et des cartes de combat en les faisant jouer
avec le moteur du jeu. Il ne lit que les cartes de combat, aucune donnée de joueur.

## Interface web

```bash
docker compose up -d --build simulator-api simulator   # ou docker compose up --watch
```

Puis ouvrir http://localhost:5174.

Une page par usage, avec un menu en haut. L'adresse change (`/#/classement`, `/#/bots`, `/#/combat`,
`/#/cartes`).

| Page | Ce qu'on y voit |
| --- | --- |
| **Classement des cartes** (au moins 6 cartes) | Chiffres clés, force de chaque carte autour de 50 % avec sa marge d'erreur (barre grise quand l'écart à 50 % reste dans la marge), moyenne par rareté, répartition au-dessus / dans la marge / en dessous, tableau détaillé. Les filtres changent les graphiques et le tableau, pas les scores. |
| **Tournoi des bots** | Score moyen de chaque bot, score mesuré face à celui attendu d'après le MMR, tableau des duels. |
| **Combat pas à pas** | Vainqueur et totaux, courbes des PV, de l'énergie et des KO, plateau et journal. Un clic sur une courbe va à cette action. « Voir le combat » le rejoue en plein écran sur le plateau du jeu, avec ses animations : lecture, pause, action précédente ou suivante, vitesse ×0,5, ×1, ×2. Le plateau est vu du joueur 1, comme en vrai combat : la réserve du joueur 2 reste cachée. |
| **Cartes** | Toutes les cartes de combat approuvées de la base, cochées par défaut, et la carte à l'essai. Cette sélection sert aux trois autres pages. « Recharger les cartes » prend en compte un ajout. |

La carte à l'essai est saisie dans la page et simulée sans être écrite en base. Avec une carte à
l'essai, le classement rappelle le score de chaque carte sans elle.

Une simulation à la fois. Les résultats restent quand on change de page et disparaissent, comme la
carte à l'essai, quand on recharge. Un résultat affiché correspond aux réglages du lancement, rappelés
au-dessus des graphiques.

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

## PV des cartes à deux attaques : mesure du 2026-12-30

À PV égaux, les profils A1 + A2 et A1 + A3 étaient en tête. Le plafond de PV de toutes les cartes à
deux attaques, A2 + A3 comprise, est abaissé de 6
(`DOUBLE_ATTACK_HP_PENALTY` dans `server/src/battle/cardBalance.ts`). Au plafond rare, 2000 combats,
graine 1 :

| | Avant | Après |
| --- | --- | --- |
| Écart entre le meilleur et le pire profil, Vétéran | 19,1 points | 14,3 points |
| Écart, Stratège | 16,9 points | 13,8 points |
| A1 + A2, Vétéran | 58,5 % | 54,7 % |
| A3 + D1, Vétéran | 39,4 % | 40,4 % |

Entre paquets au plafond (Vétéran), l'avantage de la rareté reste, parfois un peu plus marqué :

| | Commune | Peu commune | Rare | Épique |
| --- | --- | --- | --- | --- |
| Peu commune | 64,7 % | | | |
| Rare | 78,8 % | 67,9 % | | |
| Épique | 82,0 % | 76,9 % | 59,7 % | |
| Légendaire | 89,8 % | 83,8 % | 74,6 % | 64,9 % |

Sur les 12 cartes du seed (Vétéran, 4000 combats, graines 1 et 2), seule « Le Wi-Fi de l'école »
change nettement : elle passe de 75 à 71 PV et de 53,8 à 51,3 %. Les scores vont de 42,5 à 55,6 %,
contre 42,4 à 55,8 % avant : la règle encadre surtout les cartes à venir.

Effet de bord : avec Stratège, A2 + A3 descend de 49,0 à 46,6 % en rare.

Une attaque de coût 1 moins forte a aussi été essayée :
l'écart montait ou descendait selon la rareté et la valeur retirée.

Limite restante à cette date : « attaque 3 + défense » est le profil le plus faible, voir la mesure du
2027-01-01.

## « Tombé dans les pommes » : 80 PV (2026-12-30)

La carte la plus faible était une rare, sous les communes. Ses capacités étant déjà au plafond, seuls
ses PV pouvaient monter : de 70 à 80. Vétéran, 4000 combats, graines 1 et 2 : de 42,5 à 47,7 %. Elle
reste sous la moyenne, ce qui est accepté.

## PV des cartes « attaque 3 + défense » : mesure du 2027-01-01

Le plafond de PV des cartes avec une attaque de coût 3 et une défense est relevé de 8
(`HEAVY_ATTACK_DEFENSE_HP_BONUS` dans `server/src/battle/cardBalance.ts`). 4000 combats, graines 1 à 3.
Au plafond rare, bot Vétéran :

| | +0 | +4 | +6 | +8 |
| --- | --- | --- | --- | --- |
| A3 + D1 | 41,1 % | 41,9 % | 42,5 % | 43,5 % |
| A3 + D2 | 42,4 % | 44,3 % | 44,7 % | 45,3 % |
| A3 + D3 | 48,4 % | 49,8 % | 50,5 % | 51,1 % |
| Écart entre le meilleur et le pire profil | 14,8 points | 13,7 points | 12,7 points | 10,9 points |

Avec +8, l'écart baisse de 3,3 à 4 points selon la rareté (Vétéran), et de 15,2 à 10,7 points avec
Stratège, mesuré en rare seulement. Chaque rareté bat encore la précédente, de 60,6 à 68,5 %.

Limites : A3 + D1 reste le profil le plus faible en rare, et A2 + A3 descend de 49,0 à 47,6 %.

Quatre cartes du seed ont ce profil. Score de chacune quand elle seule est
augmentée, parmi les 12 cartes du seed :

| Carte | PV avant | Vétéran : +0 / +4 / +8 | Stratège : +0 / +4 / +8 |
| --- | --- | --- | --- |
| Le merge conflict (épique) | 82 | 48,2 / 52,0 / 53,6 % | 46,7 / 50,1 / 51,2 % |
| Tombé dans les pommes (rare) | 80 | 47,2 / 49,7 / 52,4 % | 49,8 / 53,0 / 55,5 % |
| Le chef-d'œuvre du siècle (épique) | 82 | 51,0 / 54,3 / 55,6 % | 49,5 / 52,2 / 53,1 % |
| La semaine des partiels (légendaire) | 85 | 53,4 / 56,1 / 58,7 % | 56,1 / 58,7 / 60,9 % |

Seules les deux plus faibles sont augmentées de 4 PV : « Le merge conflict » passe à 86 PV et « Tombé
dans les pommes » à 84 PV. Scores avec les deux changements ensemble :

| Carte | Vétéran | Stratège |
| --- | --- | --- |
| Le merge conflict | 51,6 % | 49,1 % |
| Tombé dans les pommes | 49,4 % | 52,3 % |
| Le chef-d'œuvre du siècle | 50,0 % | 47,4 % |
| La semaine des partiels | 51,8 % | 54,9 % |
