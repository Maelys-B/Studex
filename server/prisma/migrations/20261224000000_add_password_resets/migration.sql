-- Mot de passe oublié : lien de réinitialisation envoyé par mail, valable 1 h.

-- AlterTable
-- token_version est inscrit dans chaque token de connexion. L'augmenter rend invalides tous les tokens
-- déjà donnés : après une réinitialisation, toute session ouverte (y compris celle d'un voleur) est coupée.
ALTER TABLE `users` ADD COLUMN `token_version` INTEGER NOT NULL DEFAULT 0;

-- CreateTable
-- Un seul lien en cours par compte (user_id en clé primaire). Seule l'empreinte SHA-256 du jeton est stockée :
-- une fuite de la base ne permet pas de changer le mot de passe d'un joueur.
-- ON DELETE CASCADE : la suppression d'un compte efface son lien (règle 10).
CREATE TABLE `password_resets` (
    `user_id` INTEGER NOT NULL,
    `token_hash` CHAR(64) NOT NULL,
    `expires_at` TIMESTAMP(0) NOT NULL,
    `sent_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uniq_reset_token_hash`(`token_hash`),
    PRIMARY KEY (`user_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `password_resets` ADD CONSTRAINT `password_resets_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;
