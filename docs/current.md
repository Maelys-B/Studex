# Journal de bord (current)

Les entrées les plus récentes sont en haut. On ajoute, on ne réécrit pas l'historique. Règles complètes dans `CLAUDE.md`, section 10.

Format d'une entrée :

```
## AAAA-MM-JJ : titre court (IA ou auteur)
- **Fait** : ce qui a été ajouté ou modifié.
- **Pourquoi** : la raison du choix, les alternatives écartées.
- **Fichiers** : liste des fichiers touchés.
- **À suivre** : points ouverts, tests manquants, risques.
```

---

## 2026-12-18 : compétence cartes, le SQL ne choisit plus d'id (Claude)
- **Fait** : dans `skill/SKILL-CARTE.md`, le SQL d'insertion laisse la base attribuer l'`id` (repris dans `@id`), renseigne `position_collection`, nomme les images d'après le nom de la carte (`battle_SLUG.webp`) et exige un nom unique par type.
- **Pourquoi** : la version précédente prenait le plus grand `id` de `seed.sql` plus 1 avec `ON DUPLICATE KEY UPDATE`. Les cartes étudiantes créées dans l'application prennent ces mêmes `id` : une carte d'équipe pouvait remplacer la description et l'image d'un étudiant sans erreur.
- **Vérifié** : sur une base MySQL jetable, avec une carte étudiante créée après le seed, les deux modèles SQL passés deux fois par `prisma db execute` laissent la carte étudiante intacte, ne créent pas de doublon, et le seed reste rejouable.
- **Fichiers** : `skill/SKILL-CARTE.md`, `docs/current.md`.
- **À suivre** : essayer la compétence sur un vrai thème. L'`id` d'une carte peut différer d'une base à l'autre, ne pas l'écrire en dur ailleurs.

## 2026-12-09 : compétence de création de cartes par IA (Claude)
- **Fait** : `skill/SKILL-CARTE.md`. À partir d'un thème, d'un type (`collection` ou `battle`) et d'une rareté, l'IA produit la fiche de la carte, une consigne d'image à copier dans un générateur et le SQL d'insertion. Elle contient les règles de contenu, la grille d'équilibrage (proposition A) et une direction artistique commune pour toutes les images (tirée de deux illustrations de référence), avec une phrase de variante selon le type. `CLAUDE.md` section 6 mis à jour avec la décision.
- **Pourquoi** : décision de l'équipe : les images générées par IA sont acceptées si un humain les valide ; budget nul. Une compétence (un fichier d'instructions) évite une clé d'API payante, une dépendance et du code applicatif, et ne touche jamais la base : l'équipe génère l'image, l'ajoute et lance le SQL après relecture. Équilibrage : option A (fenêtres tirées des 10 cartes de combat existantes), avec des plafonds qui montent avec la rareté comme demandé ; toutes les cartes existantes respectent la grille.
- **Fichiers** : `skill/SKILL-CARTE.md`, `CLAUDE.md`, `docs/current.md`.
- **À suivre** :
  - La grille d'équilibrage reste une proposition : à valider, puis à vérifier avec les simulations bot contre bot (phase 9).
  - La carte 16 « Stack Overflow à la rescousse » contient le logo d'un site réel (nom et image) : à remplacer.
  - La direction artistique est décrite en mots : tester la consigne sur quelques thèmes et ajuster le bloc commun.
  - Un validateur automatique de la grille (logique pure avec test) pourrait être ajouté si l'outil est repris dans l'application.

## 2026-12-07 : correction de CLAUDE.md et dossier de documentation (Claude)
- **Fait** : `CLAUDE.md` aligné sur le code (avatar, couches, deck, signalement, écarts connus) ; création du dossier `docs/documentation/` pour la documentation rédigée par les IA.
- **Pourquoi** : le fichier décrivait des choses absentes ou différentes dans le code. Les exigences de sécurité sont conservées et les manques listés en section 9. La règle sur `any` en commentaire est remplacée, car l'équipe ne commente pas le TypeScript.
- **Fichiers** : `CLAUDE.md`, `docs/current.md`, `docs/documentation/README.md`.
- **À suivre** : combler les manques de la section 9, en commençant par la sécurité ; écrire `docs/documentation/architecture.md`.

## 2026-12-07 : ajout de CLAUDE.md et du journal dans le dépôt (Claude)
- **Fait** : enregistrement de `CLAUDE.md` et `docs/current.md` à partir des textes fournis par l'équipe, avec la mise en forme Markdown rétablie.
- **Pourquoi** : les deux fichiers n'étaient pas présents sur la branche `archi-ia`. Les écarts constatés avec le code sont listés ci-dessous sans être corrigés, l'équipe doit les trancher.
- **Fichiers** : `CLAUDE.md`, `docs/current.md`.
- **À suivre** :
  - `docs/architecture.md`, cité par `CLAUDE.md` (section 10) et par l'entrée du 2026-12-05, est absent du dépôt.
  - `boosterLogic.test.ts` et `evolutionLogic.test.ts` ne sont pas dans le script `test` de `server/package.json`.
  - `any` sans commentaire dans `studentCardValidation.ts` et `tradeLogic.ts`.
  - Le skill de commit et de PR est dans `skill/SKILL-PR.md`, pas dans `.claude/skills/` (section 11).
  - La carte étudiante stocke un `avatar` ; l'envoi de photo est abandonné, alors que les sections 1 et 5 parlent de photo.
  - Aucun champ de consentement trouvé dans `schema.prisma` (section 5, règle 10).

## 2026-12-05 : ajout de docs/architecture.md (Claude)
- **Fait** : carte du code (données, couches du back, flux complet du combat) et tableau « quoi mettre à jour quand on change X » ; renvoi ajouté dans `CLAUDE.md` section 10.
- **Pourquoi** : qu'une IA comprenne vite le projet et sache exactement quels fichiers, tests et docs mettre à jour après un changement.
- **Fichiers** : `docs/architecture.md`, `CLAUDE.md`, `docs/current.md`.
- **À suivre** : relire la carte avec l'équipe ; elle est écrite d'après la lecture du code, sans exécution.

## 2026-12-05 : mise en place du CLAUDE.md et du dossier docs (Claude)
- **Fait** : ajout de `CLAUDE.md` à la racine (contexte, stack, architecture, règles de code, sécurité, règles du jeu, état d'avancement) et création de `docs/current.md`.
- **Pourquoi** : que chaque IA et chaque membre de l'équipe ait le même contexte et laisse une trace de ce qui est modifié et pourquoi.
- **Fichiers** : `CLAUDE.md`, `docs/current.md`.
- **À suivre** : copier dans `docs/` les règles de combat V1, le plan du système de combat et le plan infra Docker ; trancher les écarts de la section 9 de `CLAUDE.md`.
