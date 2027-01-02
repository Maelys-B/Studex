---
name: carte
description: Crée une carte du jeu (collection ou combat) à partir d'un thème et d'un type. Produit la fiche de la carte, une consigne d'image à copier dans un générateur d'images, et le SQL d'insertion. Se déclenche quand l'utilisateur écrit "carte" avec un thème (ex: "carte collection, thème : la cantine" ou "carte combat rare, thème : le serveur qui plante").
---

# Création d'une carte

L'IA propose, **un humain de l'équipe valide** : le texte, les stats et l'image sont relus avant que la carte entre dans le jeu. Cette compétence ne génère pas l'image elle-même : elle écrit la consigne, l'équipe génère l'image avec l'outil de son choix.

## Entrée

- **Thème** (obligatoire) : le sujet de la carte.
- **Type** (obligatoire) : `collection` (meme de la vie étudiante) ou `battle` (carte de combat). Jamais `student` : chaque étudiant crée la sienne.
- **Rareté** : `common`, `uncommon`, `rare`, `epic` ou `legendary`. Obligatoire pour `battle`, `common` par défaut pour `collection`.

S'il manque le thème ou le type, les demander. Ne rien inventer d'autre.

## Règles de contenu (non négociables)

- Texte en français, ton humoristique de la vie étudiante, tutoiement comme dans les cartes existantes. Relire `server/db/seed.sql` pour imiter le ton.
- **Jamais** de personne réelle, de nom d'étudiant ou de professeur, de nom d'école ou d'entreprise.
- **Jamais** de meme existant, de logo, de marque, de personnage protégé : inspiration de mécanique seulement. Pas de nom de produit réel dans le texte ni dans l'image (pas de logo de site, de réseau social, d'éditeur).
- Rien de sexuel, de discriminant, de violent, ni d'allusion à la drogue ou à l'alcool. Les joueurs sont des étudiants, dont des mineurs.
- Aucune moquerie visant un groupe, un handicap, une origine ou un physique.
- Longueurs : nom 100 caractères au maximum, sous-titre 255 (`NULL` par défaut comme les cartes existantes), description 500 au maximum (viser 140 comme les cartes existantes).

## Carte `collection`

Fiche : nom, description, couleur (`NULL` par défaut), rareté. Aucune statistique.

## Carte `battle`

Fiche : nom, description, PV, rareté, **exactement 2 capacités**. Chaque capacité : nom, type (`attack` ou `defense`), coût en énergie (1 à 3), valeur, description.

Description d'une capacité : `Inflige X dégâts. <phrase drôle>.` ou `Bloque X dégâts. <phrase drôle>.` avec X égal à la valeur.

### Grille d'équilibrage (resserrée le 2026-12-27)

La rareté monte les plafonds : une carte plus rare peut infliger ou bloquer plus, avec un écart volontairement faible. Les 12 cartes de combat du seed respectent cette grille. Après un changement, vérifier avec `cd server && npm run simulate:cards`. La même grille est écrite dans `server/src/battle/cardBalance.ts` : modifier les deux ensemble.

| Rareté | PV (max) | PV (max) avec 2 attaques | PV (max) avec attaque de coût 3 + défense | Valeur max, coût 1 | Valeur max, coût 2 | Valeur max, coût 3 |
| --- | --- | --- | --- | --- | --- | --- |
| common | 75 | 69 | 83 | 25 | 45 | 65 |
| uncommon | 77 | 71 | 85 | 26 | 47 | 67 |
| rare | 80 | 74 | 88 | 27 | 49 | 70 |
| epic | 82 | 76 | 90 | 28 | 51 | 72 |
| legendary | 85 | 79 | 93 | 30 | 53 | 75 |

Une carte dont les deux capacités sont des attaques a 6 PV de moins au maximum (décision du 2026-12-30) : à PV égaux, les profils A1 + A2 et A1 + A3 étaient en tête. La règle vaut pour toutes les cartes à deux attaques, par simplicité.

Une carte avec une attaque de coût 3 et une défense, quel que soit le coût de la défense, a 8 PV de plus au maximum (décision du 2027-01-01) : c'était le profil le plus faible. C'est un plafond, pas une valeur à atteindre : mesurer la carte avant de l'utiliser en entier.

Planchers pour toutes les raretés : PV au moins 60, valeur au moins 20 pour un coût de 1, 40 pour un coût de 2 et 60 pour un coût de 3.

Observé sur les cartes existantes, à garder sauf décision contraire : au moins une capacité de type `attack`, au plus une capacité de type `defense`.

Ne pas dépasser un plafond pour « faire plus fort » : si le thème suggère une carte puissante, la mettre dans une rareté plus haute. Si la carte demandée ne tient pas dans la grille, le dire plutôt que de contourner.

## Consigne d'image

Écrire la consigne **en anglais** (les générateurs la comprennent mieux), format carré 1:1, **sans aucun texte dans l'image** (les générateurs écrivent mal le français) sauf demande explicite de l'équipe. La même direction artistique sert pour toutes les cartes : on ne décrit que le sujet, jamais le style, qui vient du bloc commun.

### Direction artistique commune

Illustration numérique cartoon aux accents manga, lisible au premier coup d'œil, avec :
- des contours épais et foncés, une silhouette claire du sujet ;
- un ombrage doux en aplats, avec une légère texture peinte ;
- des couleurs saturées sur un fond sombre (bleu nuit ou violet profond), avec un léger dégradé ;
- une lumière qui fait ressortir le sujet : lueur douce, lumière de contour, quelques étincelles ;
- un sujet centré, grand dans le cadre, avec des yeux ou une expression très marqués, un ton drôle et sympathique ;
- quelques éléments d'ambiance secondaires autour, sans surcharger.

Bloc à toujours recopier, avant le sujet :

```
Square 1:1 digital illustration, cartoon style with manga influences. Thick dark outlines, soft cel shading with a light painted texture, saturated colors on a dark navy-to-deep-purple background with a subtle gradient. Centered subject with a clear readable silhouette and a very expressive face, soft glow and rim lighting, a few small sparkles. Funny, friendly, student-life tone. No text, no letters, no real brands or logos, no real people, no copyrighted characters.
```

Sujet à ajouter à la suite : `Subject: [ce que la carte représente, ce qu'il fait, son émotion].`

### Variante selon le type (une phrase, pas plus)

- **collection** : ajouter `Calm, cool color palette, light humor.`
- **battle** : ajouter `Dramatic warm lighting, more intense glow and effects, epic but funny.`

Pour une carte de combat, l'intensité des effets peut monter avec la rareté (plus de lueur et d'étincelles pour `epic` et `legendary`), sans changer le reste de la direction artistique.

## Sortie attendue

1. **Fiche** de la carte (tableau lisible).
2. **Consigne d'image** dans un bloc de code, prête à copier.
3. **SQL d'insertion**, à ajouter à la fin de `server/db/seed.sql`.

### Règles du SQL (sécurité des cartes existantes)

- **Ne jamais choisir d'`id`**, ni écrire `ON DUPLICATE KEY UPDATE` avec un `id` : les cartes étudiantes créées dans l'application prennent les `id` suivants automatiquement. Un `id` deviné peut tomber sur la carte d'un étudiant et la remplacer sans erreur. La base attribue l'`id`, et `@id` le reprend pour la suite.
- **Nom unique** : vérifier dans `server/db/seed.sql` qu'aucune carte du même type ne porte déjà ce nom. Sinon le SQL modifierait cette carte : proposer un autre nom.
- Nom d'image : `collection_SLUG.webp` ou `battle_SLUG.webp`, avec SLUG tiré du nom en minuscules, sans accent, mots séparés par `_` (ex. `battle_le_serveur_qui_plante.webp`).
- Dans le SQL, doubler les apostrophes (`l''école`).

Carte `collection` (remplacer les valeurs en majuscules) :

```sql
INSERT INTO cards (name, rarity, type)
SELECT 'NOM', 'RARETE', 'collection' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM cards WHERE name = 'NOM' AND type = 'collection');

SET @id = (SELECT id FROM cards WHERE name = 'NOM' AND type = 'collection');

UPDATE cards
SET description = 'DESCRIPTION', image = 'collection_SLUG.webp', position_collection = @id
WHERE id = @id;
```

Carte `battle` :

```sql
INSERT INTO cards (name, rarity, type)
SELECT 'NOM', 'RARETE', 'battle' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM cards WHERE name = 'NOM' AND type = 'battle');

SET @id = (SELECT id FROM cards WHERE name = 'NOM' AND type = 'battle');

UPDATE cards
SET description = 'DESCRIPTION', image = 'battle_SLUG.webp', position_collection = @id, hp = PV
WHERE id = @id;

DELETE FROM card_attacks WHERE card_id = @id;

INSERT INTO card_attacks (card_id, slot, name, kind, energy_cost, damage, description) VALUES
    (@id, 1, 'CAPACITE_1', 'attack', COUT, VALEUR, 'Inflige VALEUR dégâts. PHRASE.'),
    (@id, 2, 'CAPACITE_2', 'defense', COUT, VALEUR, 'Bloque VALEUR dégâts. PHRASE.');
```

Ce SQL est rejouable (`npm run db:seed` peut le relancer sans créer de doublon). L'`id` d'une même carte peut différer d'une base à l'autre : ne jamais l'écrire en dur ailleurs.

L'image va dans `src/features/cards/assets/cards_collection/` (collection) ou `src/features/cards/assets/cards_battle/` (combat), au format `.webp`.

4. **Liste de validation** pour l'humain : texte relu, rien ne désigne une personne réelle, image sans logo ni texte parasite, stats dans la grille, filtre de mots passé.

## Vérification du filtre de mots

Avant d'insérer, passer le nom et les descriptions dans le filtre du projet, depuis `server/` :

```bash
npx tsx -e "import { containsForbiddenWord } from './src/services/moderation/wordFilter.ts'; console.log(containsForbiddenWord('TEXTE'))"
```

`false` est attendu.

## Ce que l'IA ne fait pas

- Elle ne génère pas l'image elle-même et n'écrit rien dans la base : l'équipe le fait après validation.
- Elle ne modifie pas les cartes existantes et ne change pas la grille d'équilibrage sans décision de l'équipe.
