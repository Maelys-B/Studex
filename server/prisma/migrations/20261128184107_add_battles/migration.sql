-- CreateTable
CREATE TABLE `battles` (
    `id` CHAR(36) NOT NULL,
    `player_a_id` INTEGER NULL,
    `player_b_id` INTEGER NULL,
    `bot_id` VARCHAR(50) NULL,
    `result` ENUM('player_a', 'player_b', 'draw') NOT NULL,
    `seed` INTEGER NOT NULL,
    `turns` INTEGER NOT NULL,
    `log` JSON NOT NULL,
    `started_at` TIMESTAMP(0) NOT NULL,
    `ended_at` TIMESTAMP(0) NOT NULL,

    INDEX `battles_player_a_id_idx`(`player_a_id`),
    INDEX `battles_player_b_id_idx`(`player_b_id`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `battles` ADD CONSTRAINT `battles_player_a_id_fkey` FOREIGN KEY (`player_a_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `battles` ADD CONSTRAINT `battles_player_b_id_fkey` FOREIGN KEY (`player_b_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
