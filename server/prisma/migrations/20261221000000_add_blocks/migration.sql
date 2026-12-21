-- Blocage d'un joueur par un autre (CLAUDE.md, section 5, règle 7).
-- Une ligne par sens : seule la personne qui bloque (blocker_id) peut lever son blocage.
-- Les effets valent dans les deux sens et sont appliqués par blockService.
-- ON DELETE CASCADE : la suppression d'un compte efface ses blocages (règle 10).
-- CreateTable
CREATE TABLE `blocks` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `blocker_id` INTEGER NOT NULL,
    `blocked_id` INTEGER NOT NULL,
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uniq_block_pair`(`blocker_id`, `blocked_id`),
    INDEX `blocked_id`(`blocked_id`),
    PRIMARY KEY (`id`),
    -- On ne peut pas se bloquer soi-même.
    CONSTRAINT `chk_blocks_not_self` CHECK (`blocker_id` <> `blocked_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `blocks` ADD CONSTRAINT `blocks_ibfk_1` FOREIGN KEY (`blocker_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `blocks` ADD CONSTRAINT `blocks_ibfk_2` FOREIGN KEY (`blocked_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;
