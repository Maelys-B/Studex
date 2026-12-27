USE studex;

INSERT INTO cards (id, name, subtitle, description, image, color, rarity, type) VALUES
    (1, 'Mon ordi qui rame', NULL, 'Il met 3 plombes à s''allumer, les fenêtres tournent en boucle et tu poses ta souris 10 fois avant qu''il réagisse.', 'collection_01.webp', NULL, 'common', 'collection'),
    (2, 'Le café tiède', NULL, 'Tu l''as posé « deux minutes » sur le bureau. Il est maintenant à température ambiante et tu le bois quand même.', 'collection_02.webp', NULL, 'common', 'collection'),
    (3, 'La salle 204 sans prise', NULL, 'Trente étudiants, une seule multiprise et un portable à 3 %. Celui qui arrive en retard code sur ses genoux.', 'collection_03.webp', NULL, 'uncommon', 'collection'),
    (4, 'Le TP de 8h', NULL, 'Le prof est là, le café aussi, mais ton cerveau est encore dans ton lit. Tu rends un compte rendu à moitié rêvé.', 'collection_04.webp', NULL, 'uncommon', 'collection'),
    (5, 'Le groupe de projet fantôme', NULL, 'Quatre noms sur le rendu, un seul qui a travaillé. Les trois autres « avaient prévu de s''y mettre ».', 'collection_05.webp', NULL, 'rare', 'collection'),
    (6, 'La cafète en fin de mois', NULL, 'Le menu du jour, ce sont des pâtes. Encore. Tu comptes tes pièces pour savoir si tu peux te payer la compote.', 'collection_06.webp', NULL, 'rare', 'collection'),
    (7, 'Le prof qui a oublié le micro', NULL, 'Il parle très bas depuis 20 minutes, personne n''ose lui dire, et le fond de la salle a abandonné depuis longtemps.', 'collection_07.webp', NULL, 'epic', 'collection'),
    (8, 'La nuit blanche avant le rendu', NULL, 'À 3h du matin tu écris la conclusion. À 7h tu relis. À 8h tu rends. À 9h tu te demandes ce que tu as écrit.', 'collection_08.webp', NULL, 'epic', 'collection'),
    (9, 'Le 20/20 mythique', NULL, 'On en parle dans les couloirs, personne n''en a jamais vu un. Certains disent qu''il existe en maths. Peut-être.', 'collection_09.webp', NULL, 'legendary', 'collection'),
    (10, 'Le diplôme en poche', NULL, 'Cinq ans de cafés tièdes et de nuits blanches pour un papier. Il est enfin dans ta poche, et tu ne sais plus où tu l''as rangé.', 'collection_10.webp', NULL, 'legendary', 'collection'),
    (11, 'Ça marche sur ma machine', NULL, 'Le bug n''existe pas : c''est ta configuration qui est mauvaise.', 'battle_11.webp', NULL, 'common', 'battle'),
    (12, 'Café de la machine', NULL, 'Il est brûlant et il a un goût étrange, mais il réveille.', 'battle_12.webp', NULL, 'common', 'battle'),
    (13, 'Le Wi-Fi de l''école', NULL, 'Il attend que la page charge. Il attendra longtemps.', 'battle_13.webp', NULL, 'uncommon', 'battle'),
    (14, 'Ctrl+Z', NULL, 'Un petit retour en arrière sauve beaucoup de journées.', 'battle_14.webp', NULL, 'uncommon', 'battle'),
    (15, 'Rendu à 23h59', NULL, 'La panique rend très productif.', 'battle_15.webp', NULL, 'rare', 'battle'),
    (16, 'Stack Overflow à la rescousse', NULL, 'La réponse acceptée date de 2014, mais elle marche encore.', 'battle_16.webp', NULL, 'rare', 'battle'),
    (17, 'git push --force', NULL, 'Tes collègues vont avoir des questions.', 'battle_17.webp', NULL, 'epic', 'battle'),
    (18, 'Le merge conflict', NULL, 'Il faut d''abord résoudre le conflit. Bonne chance.', 'battle_18.webp', NULL, 'epic', 'battle'),
    (19, 'rm -rf /', NULL, 'Aucune confirmation demandée, aucun retour en arrière possible.', 'battle_19.webp', NULL, 'legendary', 'battle'),
    (20, 'La semaine des partiels', NULL, 'Cinq examens en cinq jours et une seule nuit de révision.', 'battle_20.webp', NULL, 'legendary', 'battle'),
    (31, 'Maëlys.B', 'Adore le tennis mais elle est nul', NULL, 'student_01.webp', '#2aa9ad', 'uncommon', 'student'),
    (32, 'Théo.B', 'Le roi du style entrepreneur', NULL, 'student_02.webp', '#ffe100', 'rare', 'student'),
    (33, 'Mahé.P', 'Un chien', NULL, 'student_03.webp', '#00e5ff', 'common', 'student'),
    (34, 'Antoine.A', 'Un canadian Pinguoin', NULL, 'student_04.webp', '#0800ff', 'epic', 'student'),
    (35, 'Julien.V', 'Le roi des girondins', NULL, 'student_05.webp', '#e100ff', 'legendary', 'student')
ON DUPLICATE KEY UPDATE description = VALUES(description), image = VALUES(image);

UPDATE cards SET hp = CASE id
    WHEN 11 THEN 70 WHEN 12 THEN 60
    WHEN 13 THEN 75 WHEN 14 THEN 80
    WHEN 15 THEN 65 WHEN 16 THEN 85
    WHEN 17 THEN 70 WHEN 18 THEN 90
    WHEN 19 THEN 70 WHEN 20 THEN 95
END
WHERE id BETWEEN 11 AND 20;

DELETE FROM card_attacks WHERE card_id BETWEEN 11 AND 20;
INSERT INTO card_attacks (card_id, slot, name, kind, energy_cost, damage, description) VALUES
    (11, 1, 'Aucun bug ici', 'defense', 1, 25, 'Bloque 25 dégâts. Il n''a jamais vu ce bug.'),
    (11, 2, 'Démo qui plante', 'attack', 2, 40, 'Inflige 40 dégâts. Ça marchait pourtant ce matin.'),
    (12, 1, 'Jet brûlant', 'attack', 1, 20, 'Inflige 20 dégâts. Attention, c''est très chaud.'),
    (12, 2, 'Double expresso', 'attack', 2, 45, 'Inflige 45 dégâts. Il n''a pas dormi non plus.'),
    (13, 1, 'Connexion instable', 'attack', 1, 20, 'Inflige 20 dégâts. Le chargement n''en finit pas.'),
    (13, 2, 'Coupure en plein rendu', 'attack', 3, 65, 'Inflige 65 dégâts. Tout est perdu, sans sauvegarde.'),
    (14, 1, 'Annuler', 'defense', 1, 30, 'Bloque 30 dégâts. Comme si rien ne s''était passé.'),
    (14, 2, 'Ctrl+Z x 50', 'attack', 2, 45, 'Inflige 45 dégâts. Plus rien ne reste de la veille.'),
    (15, 1, 'Dernière minute', 'attack', 2, 50, 'Inflige 50 dégâts. La panique rend très productif.'),
    (15, 2, 'Commit sans relire', 'attack', 3, 75, 'Inflige 75 dégâts. Pas le temps de tester.'),
    (16, 1, 'Copier-coller', 'attack', 1, 25, 'Inflige 25 dégâts. Sans lire la réponse.'),
    (16, 2, 'Réponse de 2014', 'defense', 2, 55, 'Bloque 55 dégâts. Elle marche encore, étonnamment.'),
    (17, 1, 'git push --force', 'attack', 3, 80, 'Inflige 80 dégâts. Tes collègues vont avoir des questions.'),
    (17, 2, 'Merge de la dernière chance', 'attack', 2, 45, 'Inflige 45 dégâts. Tout est vert… presque.'),
    (18, 1, '<<<<<<< HEAD', 'defense', 2, 50, 'Bloque 50 dégâts. Personne ne passe avant la résolution.'),
    (18, 2, 'Conflit sur 42 fichiers', 'attack', 3, 70, 'Inflige 70 dégâts. Personne ne sait lequel garder.'),
    (19, 1, 'sudo', 'attack', 2, 50, 'Inflige 50 dégâts. Plus aucune permission demandée.'),
    (19, 2, 'rm -rf /', 'attack', 3, 85, 'Inflige 85 dégâts. Aucun retour en arrière possible.'),
    (20, 1, 'Révisions de la veille', 'defense', 1, 30, 'Bloque 30 dégâts. Tout le cours en une seule nuit.'),
    (20, 2, 'Les partiels', 'attack', 3, 75, 'Inflige 75 dégâts. Cinq examens en cinq jours.');

UPDATE cards SET position_collection = CASE id
    WHEN 31 THEN 21 WHEN 32 THEN 22 WHEN 33 THEN 23 WHEN 34 THEN 24 WHEN 35 THEN 25
    ELSE id
END;

INSERT INTO cards (name, rarity, type)
SELECT 'Tombé dans les pommes', 'rare', 'battle' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM cards WHERE name = 'Tombé dans les pommes' AND type = 'battle');

SET @id = (SELECT id FROM cards WHERE name = 'Tombé dans les pommes' AND type = 'battle');

UPDATE cards
SET description = 'Premier TP de prise de sang : tu as vu une goutte, puis plus rien. Tu te réveilles sur le carrelage, entouré de toute la promo.', image = 'battle_tombe_dans_les_pommes.webp', position_collection = @id, hp = 70
WHERE id = @id;

DELETE FROM card_attacks WHERE card_id = @id;

INSERT INTO card_attacks (card_id, slot, name, kind, energy_cost, damage, description) VALUES
    (@id, 1, 'Jambes en l''air', 'defense', 1, 30, 'Bloque 30 dégâts. Tout le monde s''écarte et t''évente avec un cahier.'),
    (@id, 2, 'Chute libre', 'attack', 3, 70, 'Inflige 70 dégâts. Tu t''es écroulé pile sur le chariot de matériel.');

INSERT INTO cards (name, rarity, type)
SELECT 'Le chef-d''œuvre du siècle', 'epic', 'battle' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM cards WHERE name = 'Le chef-d''œuvre du siècle' AND type = 'battle');

SET @id = (SELECT id FROM cards WHERE name = 'Le chef-d''œuvre du siècle' AND type = 'battle');

UPDATE cards
SET description = 'Ton projet de fin d''année est si beau que le jury a pleuré. Même le prof qui ne sourit jamais a pris une photo.', image = 'battle_37.webp', position_collection = @id, hp = 85
WHERE id = @id;

DELETE FROM card_attacks WHERE card_id = @id;

INSERT INTO card_attacks (card_id, slot, name, kind, energy_cost, damage, description) VALUES
    (@id, 1, 'Couche de vernis', 'defense', 2, 55, 'Bloque 55 dégâts. Trois couches, et plus personne n''ose y toucher.'),
    (@id, 2, 'Coup de pinceau magistral', 'attack', 3, 80, 'Inflige 80 dégâts. Un seul trait, et toute la salle reste bouche bée.');
