-- Abus signalés à la modération : un joueur qui atteint la 3e infraction de la semaine (messages WebSocket en trop)
-- laisse une ligne ici, une par jour au plus. Les compteurs et les blocages restent dans Redis.

-- CreateTable
-- kind est un ENUM pour accueillir d'autres types d'abus plus tard : la page de modération a une section par type.
-- ON DELETE CASCADE : la suppression d'un compte efface ses signalements d'abus (règle 10).
CREATE TABLE `abuse_reports` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `kind` ENUM('websocket_flood') NOT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_abuse_kind_user`(`kind`, `user_id`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `abuse_reports` ADD CONSTRAINT `abuse_reports_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;
