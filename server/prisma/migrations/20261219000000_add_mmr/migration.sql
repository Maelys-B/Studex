-- MMR caché (Elo) du matchmaking : tout le monde démarre à 1000.
-- Il n'est jamais envoyé au client : il sert à apparier deux joueurs, pas à être affiché.
-- ranked_battles compte les combats classés qui ont changé le MMR : il donne le facteur K
-- (32 sur les 20 premiers combats classés, puis 16).
ALTER TABLE `users`
    ADD COLUMN `mmr` INTEGER NOT NULL DEFAULT 1000,
    ADD COLUMN `ranked_battles` INTEGER NOT NULL DEFAULT 0,
    ADD CONSTRAINT `chk_users_mmr` CHECK (`mmr` >= 0);

-- Un combat est classé seulement s'il vient de la file d'attente et oppose deux humains.
-- Les combats contre un bot et les combats amicaux restent à 0 : ils ne touchent pas au MMR.
ALTER TABLE `battles` ADD COLUMN `ranked` BOOLEAN NOT NULL DEFAULT false;
