-- Données de développement : ne jamais exécuter en production
-- Idempotent : relancé à chaque démarrage du conteneur, il remet les comptes de test dans leur état de départ
-- Mot de passe de tous les comptes : studex123

USE studex;

-- Hash bcrypt de « studex123 », écrit une seule fois
SET @pwd = '$2b$10$CttI5dL.WZdVihgYUUG8leWi2mBgeiVh41T/F0KRl/O80R1QOXkhy';

-- Comptes
-- Le MMR repart à 1000 (et le compteur de combats classés à 0) à chaque démarrage :
-- sinon les comptes de test dérivent au fil des combats et le matchmaking ne se teste plus dans les mêmes conditions
-- Suppression (1000) sert à tester la suppression de compte. Une fois effacé, il revient au démarrage suivant.
-- deletion_requested_at n'est volontairement pas remis à vide : on peut avancer la date puis redémarrer le serveur
-- pour voir le compte s'effacer (voir docs/documentation/suppression-compte.md)
INSERT INTO users (id, username, email, password, role, coins, mmr, ranked_battles, email_verified) VALUES
    (1000, 'Suppression', 'suppression@studex.local', @pwd, 'user', 100, 1000, 0, TRUE),
    (1001, 'Admin',     'admin@studex.local',   @pwd, 'admin', 5000, 1000, 0, TRUE),
    (1002, 'Joueur',    'joueur@studex.local',  @pwd, 'user',  1000, 1000, 0, TRUE),
    (1003, 'Ami',       'ami@studex.local',     @pwd, 'user',  500,  1000, 0, TRUE),
    (1004, 'Attente',   'attente@studex.local', @pwd, 'user',  200,  1000, 0, TRUE),
    (1005, 'Refuse',    'refuse@studex.local',  @pwd, 'user',  200,  1000, 0, TRUE),
    (1006, 'Nouveau',   'nouveau@studex.local', @pwd, 'user',  0,    1000, 0, TRUE)
ON DUPLICATE KEY UPDATE username = VALUES(username), email = VALUES(email), password = VALUES(password), role = VALUES(role),
    coins = VALUES(coins), mmr = VALUES(mmr), ranked_battles = VALUES(ranked_battles), email_verified = VALUES(email_verified);

-- École de test : permet d'essayer l'inscription en local avec une adresse en @studex.local (mails dans Mailpit)
INSERT INTO school_domains (domain, school_name) VALUES ('studex.local', 'École de test Studex')
ON DUPLICATE KEY UPDATE school_name = VALUES(school_name);

-- Cartes étudiantes : une validée par talent, une en attente, une refusée, aucune pour Nouveau
INSERT INTO cards (id, name, subtitle, color, avatar, rarity, type, created_by, status, talent) VALUES
    (1000, 'Suppression.T', 'Bientôt effacé', '#ff7a00', '{"pose": 0, "skin": "#e0ac69", "hair": 1, "eyes": 1, "mouth": 1, "outfit": 0}', 'legendary', 'student', 1000, 'approved', 'striker'),
    (1001, 'Admin.T',   'Compte administrateur', '#2aa9ad', '{"pose": 0, "skin": "#f1c27d", "hair": 0, "eyes": 0, "mouth": 0, "outfit": 0}', 'common', 'student', 1001, 'approved', 'striker'),
    (1002, 'Joueur.T',  'Toujours prêt à jouer', '#ffe100', '{"pose": 1, "skin": "#c68642", "hair": 2, "eyes": 1, "mouth": 1, "outfit": 0}', 'common', 'student', 1002, 'approved', 'guardian'),
    (1003, 'Ami.T',     'Attend une réponse',    '#e100ff', '{"pose": 2, "skin": "#8d5524", "hair": 4, "eyes": 3, "mouth": 2, "outfit": 0}', 'common', 'student', 1003, 'approved', 'energizer'),
    (1004, 'Attente.T', 'Pas encore validée',    '#00e5ff', '{"pose": 0, "skin": "#ffdbac", "hair": 1, "eyes": 2, "mouth": 3, "outfit": 1}', 'common', 'student', 1004, 'pending',  'striker'),
    (1005, 'Refuse.T',  'Sous-titre refusé',     '#0800ff', '{"pose": 0, "skin": "#e0ac69", "hair": 3, "eyes": 4, "mouth": 0, "outfit": 2}', 'common', 'student', 1005, 'rejected', 'guardian')
ON DUPLICATE KEY UPDATE name = VALUES(name), subtitle = VALUES(subtitle), color = VALUES(color), avatar = VALUES(avatar),
    rarity = VALUES(rarity), created_by = VALUES(created_by), status = VALUES(status), talent = VALUES(talent);

-- Collections : on vide puis on remplit, pour repartir du même état à chaque démarrage
-- Chaque exemplaire prend la rareté de base de sa carte
DELETE FROM user_cards WHERE user_id BETWEEN 1000 AND 1006;
INSERT INTO user_cards (user_id, card_id, rarity, quantity)
SELECT v.user_id, v.card_id, c.rarity, v.quantity
FROM (VALUES
    -- Admin : toutes les cartes de collection et de combat, avec des doublons
    ROW(1001, 1, 3), ROW(1001, 2, 2), ROW(1001, 3, 1), ROW(1001, 4, 1), ROW(1001, 5, 1),
    ROW(1001, 6, 1), ROW(1001, 7, 1), ROW(1001, 8, 1), ROW(1001, 9, 1), ROW(1001, 10, 1),
    ROW(1001, 11, 2), ROW(1001, 12, 1), ROW(1001, 13, 1), ROW(1001, 14, 1), ROW(1001, 15, 1),
    ROW(1001, 16, 1), ROW(1001, 17, 1), ROW(1001, 18, 1), ROW(1001, 19, 1), ROW(1001, 20, 1),
    -- Joueur : une partie des cartes, de quoi faire un deck de combat,
    -- et 6 exemplaires de la carte d'Admin pour tester l'évolution (1 + 5 doublons)
    ROW(1002, 1, 1), ROW(1002, 4, 2), ROW(1002, 6, 1),
    ROW(1002, 15, 1), ROW(1002, 16, 1), ROW(1002, 17, 1), ROW(1002, 18, 1), ROW(1002, 19, 1), ROW(1002, 20, 1),
    ROW(1002, 1001, 6),
    -- Ami : juste assez pour combattre (5 cartes de combat)
    ROW(1003, 2, 1), ROW(1003, 11, 1), ROW(1003, 12, 1), ROW(1003, 13, 1), ROW(1003, 14, 1), ROW(1003, 15, 1),
    -- Suppression : deux cartes, effacées avec son compte
    ROW(1000, 1, 1), ROW(1000, 11, 1),
    -- Attente et Refuse : quelques cartes, mais pas de carte validée
    ROW(1004, 1, 1), ROW(1004, 11, 1),
    ROW(1005, 2, 1), ROW(1005, 12, 1)
) AS v (user_id, card_id, quantity)
JOIN cards c ON c.id = v.card_id;

-- Les évolutions faites pendant les tests débloquent des raretés : on remet celles de départ
UPDATE cards SET rarity = CASE id
    WHEN 31 THEN 'uncommon' WHEN 32 THEN 'rare' WHEN 33 THEN 'common' WHEN 34 THEN 'epic' WHEN 35 THEN 'legendary'
END
WHERE id IN (31, 32, 33, 34, 35);

-- Cartes étudiantes à plusieurs raretés, pour voir l'évolution à différents stades
-- Rappel des doublons à sacrifier : commune 5, uncommon 4, rare 3, epic 2
-- Maëlys.B (31) a débloqué uncommon, Théo.B (32) rare, Antoine.A (34) epic, Julien.V (35) légendaire
INSERT INTO user_cards (user_id, card_id, rarity, quantity) VALUES
    -- Joueur (en plus des 6 Admin.T communes, prêtes à évoluer)
    (1002, 1003, 'common',    3),  -- Ami.T : 2 doublons sur 5
    (1002, 33,   'common',    4),  -- Mahé.P : 3 doublons sur 5
    (1002, 31,   'common',    1),  -- Maëlys.B en deux versions :
    (1002, 31,   'uncommon',  5),  --   4 doublons sur 4, prête à passer rare (nouvelle rareté)
    (1002, 32,   'rare',      2),  -- Théo.B : 1 doublon sur 3
    (1002, 34,   'epic',      3),  -- Antoine.A : 2 doublons sur 2, prête à passer légendaire
    (1002, 35,   'legendary', 1),  -- Julien.V : déjà au maximum
    (1002, 1000, 'common',    3),  -- Suppression.T : 3 + 6 = 9 coins remboursés à Joueur
    (1002, 1000, 'rare',      1),
    -- Ami
    (1003, 1000, 'legendary', 1),  -- Suppression.T : 60 coins remboursés à Ami
    -- Admin
    (1001, 1002, 'common',    6),  -- Joueur.T : prête à évoluer, Joueur recevra la notification
    (1001, 1003, 'common',    2),  -- Ami.T : 1 doublon sur 5
    (1001, 32,   'uncommon',  3),  -- Théo.B : 2 doublons sur 4
    (1001, 32,   'rare',      1);  -- Théo.B aussi en rare

-- Decks de combat : 5 cartes de combat possédées par chaque compte qui peut combattre
-- Attente, Refuse et Nouveau n'en ont pas : leur carte étudiante n'est pas validée
-- La suppression d'un deck emporte ses deck_cards (ON DELETE CASCADE)
DELETE FROM decks WHERE user_id BETWEEN 1000 AND 1006;
INSERT INTO decks (id, user_id, name) VALUES
    (1001, 1001, 'Deck Admin'),
    (1002, 1002, 'Deck Joueur'),
    (1003, 1003, 'Deck Ami');
INSERT INTO deck_cards (deck_id, card_id) VALUES
    (1001, 11), (1001, 12), (1001, 13), (1001, 14), (1001, 15),
    (1002, 15), (1002, 16), (1002, 17), (1002, 18), (1002, 19),
    (1003, 11), (1003, 12), (1003, 13), (1003, 14), (1003, 15);

-- Boosters : tout le monde au maximum (5), compteur relancé à maintenant
INSERT INTO user_boosters (user_id, stored_booster, last_gained_at) VALUES
    (1000, 5, UNIX_TIMESTAMP() * 1000),
    (1001, 5, UNIX_TIMESTAMP() * 1000), (1002, 5, UNIX_TIMESTAMP() * 1000), (1003, 5, UNIX_TIMESTAMP() * 1000),
    (1004, 5, UNIX_TIMESTAMP() * 1000), (1005, 5, UNIX_TIMESTAMP() * 1000), (1006, 5, UNIX_TIMESTAMP() * 1000)
ON DUPLICATE KEY UPDATE stored_booster = VALUES(stored_booster), last_gained_at = VALUES(last_gained_at);

-- Blocages : aucun au départ, pour que les amitiés et les échanges ci-dessous restent cohérents
DELETE FROM blocks WHERE blocker_id BETWEEN 1000 AND 1006 OR blocked_id BETWEEN 1000 AND 1006;

-- Amitiés : user_low / user_high = le plus petit et le plus grand id, pour la contrainte d'unicité de la paire
DELETE FROM friendships WHERE requester_id BETWEEN 1000 AND 1006 OR addressee_id BETWEEN 1000 AND 1006;
INSERT INTO friendships (requester_id, addressee_id, status, user_low, user_high) VALUES
    (1000, 1002, 'accepted', 1000, 1002),
    (1001, 1002, 'accepted', 1001, 1002),
    (1003, 1001, 'pending',  1001, 1003),
    (1002, 1004, 'pending',  1002, 1004);

-- Échanges entre Admin et Joueur (amis) : au moins un à traiter par chacun
DELETE FROM trades WHERE initiator_id BETWEEN 1000 AND 1006 OR partner_id BETWEEN 1000 AND 1006;
INSERT INTO trades (id, initiator_id, partner_id, turn_user_id, initiator_coins, partner_coins, status, updated_at) VALUES
    (1000, 1002, 1001, 1001, 0,  10,  'pending', NOW()),  -- contient Suppression.T : annulé quand le compte est effacé
    (1001, 1002, 1001, 1001, 50, 0,   'pending', NOW()),
    (1002, 1001, 1002, 1002, 0,  100, 'pending', NOW()),
    (1003, 1002, 1001, 1001, 0,  0,   'declined', NOW());
INSERT INTO trade_items (trade_id, giver_id, card_id, rarity, quantity)
SELECT v.trade_id, v.giver_id, v.card_id, c.rarity, v.quantity
FROM (VALUES
    ROW(1001, 1002, 17, 1), ROW(1001, 1001, 3, 1),
    ROW(1002, 1001, 1, 2),  ROW(1002, 1002, 4, 1),
    ROW(1003, 1002, 6, 1),  ROW(1003, 1001, 9, 1)
) AS v (trade_id, giver_id, card_id, quantity)
JOIN cards c ON c.id = v.card_id;
INSERT INTO trade_items (trade_id, giver_id, card_id, rarity, quantity) VALUES (1000, 1002, 1000, 'common', 1);

-- Notifications : on repart de zéro
DELETE FROM notifications WHERE user_id BETWEEN 1000 AND 1006;

-- Signalements à traiter par l'admin : une carte et un joueur
DELETE FROM reports WHERE reporter_id BETWEEN 1000 AND 1006;
INSERT INTO reports (reporter_id, reported_user_id, card_id, reason, message) VALUES
    (1002, NULL, 1004, 'inappropriate', 'Le sous-titre de cette carte n''est pas correct.'),
    (1003, 1005, NULL, 'spam', 'Il m''envoie des demandes en boucle.');

