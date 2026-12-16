-- Un seul deck par joueur pour l'instant : l'unicité sur user_id le garantit.
-- La table reste une table à part (et garde un nom) pour pouvoir passer à
-- plusieurs decks plus tard sans réécrire les cartes du deck.
-- CreateTable
CREATE TABLE `decks` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `name` VARCHAR(50) NOT NULL DEFAULT 'Mon deck',
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uniq_deck_user`(`user_id`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- La clé primaire (deck_id, card_id) interdit deux fois la même carte dans un deck.
-- Le nombre de cartes (5) ne peut pas s'écrire en CHECK sans sous-requête :
-- il est vérifié dans deckService, dans une transaction.
-- CreateTable
CREATE TABLE `deck_cards` (
    `card_id` INTEGER NOT NULL,
    `deck_id` INTEGER NOT NULL,

    INDEX `card_id`(`card_id`),
    PRIMARY KEY (`deck_id`, `card_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `decks` ADD CONSTRAINT `decks_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `deck_cards` ADD CONSTRAINT `deck_cards_ibfk_1` FOREIGN KEY (`card_id`) REFERENCES `cards`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `deck_cards` ADD CONSTRAINT `deck_cards_ibfk_2` FOREIGN KEY (`deck_id`) REFERENCES `decks`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;
