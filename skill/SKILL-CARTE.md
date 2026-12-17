---
name: creation-carte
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

### Grille d'équilibrage (proposition A, à valider par l'équipe)

Tirée des 10 cartes de combat existantes (2 par rareté). La rareté monte les plafonds : une carte plus rare peut infliger ou bloquer plus. Les cartes existantes respectent toutes cette grille.

| Rareté | PV (max) | Valeur max, coût 1 | Valeur max, coût 2 | Valeur max, coût 3 |
| --- | --- | --- | --- | --- |
| common | 75 | 25 | 45 | 65 |
| uncommon | 80 | 30 | 50 | 70 |
| rare | 85 | 30 | 55 | 75 |
| epic | 90 | 30 | 55 | 80 |
| legendary | 95 | 30 | 60 | 85 |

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
3. **SQL d'insertion**, avec un `id` libre : lire `server/db/seed.sql` et prendre le plus grand `id` existant plus 1 (en cas de doute, demander). Nom d'image : `collection_NN.webp` ou `battle_NN.webp` avec NN égal à l'`id`.

```sql
INSERT INTO cards (id, name, subtitle, description, image, color, rarity, type) VALUES
    (ID, 'NOM', NULL, 'DESCRIPTION', 'battle_ID.webp', NULL, 'RARETE', 'battle')
ON DUPLICATE KEY UPDATE description = VALUES(description), image = VALUES(image);
```

Pour un combat, ajouter les PV et les deux capacités (même forme que `seed.sql`) :

```sql
UPDATE cards SET hp = PV WHERE id = ID;

INSERT INTO card_attacks (card_id, slot, name, kind, energy_cost, damage, description) VALUES
    (ID, 1, 'CAPACITE_1', 'attack', COUT, VALEUR, 'Inflige VALEUR dégâts. PHRASE.'),
    (ID, 2, 'CAPACITE_2', 'defense', COUT, VALEUR, 'Bloque VALEUR dégâts. PHRASE.');
```

L'image va dans `src/features/boosters/assets/cards_collection/` (collection) ou `src/features/boosters/assets/cards_battle/` (combat), au format `.webp`.

4. **Liste de validation** pour l'humain : texte relu, rien ne désigne une personne réelle, image sans logo ni texte parasite, stats dans la grille, filtre de mots passé.

## Vérification du filtre de mots

Avant d'insérer, passer le nom et les descriptions dans le filtre du projet, depuis `server/` :

```bash
npx tsx -e "import { containsForbiddenWord } from './src/services/wordFilter.ts'; console.log(containsForbiddenWord('TEXTE'))"
```

`false` est attendu.

## Ce que l'IA ne fait pas

- Elle ne génère pas l'image elle-même et n'écrit rien dans la base : l'équipe le fait après validation.
- Elle ne modifie pas les cartes existantes et ne change pas la grille d'équilibrage sans décision de l'équipe.
