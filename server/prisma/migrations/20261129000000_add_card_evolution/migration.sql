-- Rareté de chaque exemplaire possédé : on remplit avec la rareté de la carte, puis on la rend obligatoire
ALTER TABLE `user_cards` ADD COLUMN `rarity` ENUM('common', 'uncommon', 'rare', 'epic', 'legendary') NULL AFTER `card_id`;
UPDATE `user_cards` uc JOIN `cards` c ON c.id = uc.card_id SET uc.rarity = c.rarity;
ALTER TABLE `user_cards` MODIFY `rarity` ENUM('common', 'uncommon', 'rare', 'epic', 'legendary') NOT NULL;

-- Une ligne par (joueur, carte, rareté)
ALTER TABLE `user_cards` DROP PRIMARY KEY, ADD PRIMARY KEY (`user_id`, `card_id`, `rarity`);

-- Rareté de l'exemplaire échangé
ALTER TABLE `trade_items` ADD COLUMN `rarity` ENUM('common', 'uncommon', 'rare', 'epic', 'legendary') NULL AFTER `card_id`;
UPDATE `trade_items` ti JOIN `cards` c ON c.id = ti.card_id SET ti.rarity = c.rarity;
ALTER TABLE `trade_items` MODIFY `rarity` ENUM('common', 'uncommon', 'rare', 'epic', 'legendary') NOT NULL;

-- Le nouvel index unique est créé avant de supprimer l'ancien, qui sert à la clé étrangère sur trade_id
CREATE UNIQUE INDEX `trade_items_trade_id_giver_id_card_id_rarity_key` ON `trade_items`(`trade_id`, `giver_id`, `card_id`, `rarity`);
DROP INDEX `trade_items_trade_id_giver_id_card_id_key` ON `trade_items`;

-- CreateTable
CREATE TABLE `notifications` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `type` ENUM('rarity_unlocked') NOT NULL,
    `actor_id` INTEGER NULL,
    `card_id` INTEGER NULL,
    `rarity` ENUM('common', 'uncommon', 'rare', 'epic', 'legendary') NULL,
    `is_read` BOOLEAN NOT NULL DEFAULT false,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `notifications_user_id_is_read_idx`(`user_id`, `is_read`),
    INDEX `notifications_actor_id_idx`(`actor_id`),
    INDEX `notifications_card_id_idx`(`card_id`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_card_id_fkey` FOREIGN KEY (`card_id`) REFERENCES `cards`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
