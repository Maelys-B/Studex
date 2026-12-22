-- Vérification étudiant par e-mail d'école (CLAUDE.md, section 5, règle 9).
-- Un compte ne peut pas se connecter tant que email_verified est faux.

-- AlterTable
ALTER TABLE `users` ADD COLUMN `email_verified` BOOLEAN NOT NULL DEFAULT false;

-- Les comptes créés avant cette migration sont des comptes de test (aucun vrai joueur à ce jour) :
-- on les marque vérifiés pour ne bloquer personne.
UPDATE `users` SET `email_verified` = true;

-- CreateTable
-- Un seul lien en cours par compte (user_id en clé primaire). Seule l'empreinte SHA-256 du jeton est stockée :
-- une fuite de la base ne permet pas de valider un compte à la place de son propriétaire.
-- ON DELETE CASCADE : la suppression d'un compte efface son lien (règle 10).
CREATE TABLE `email_verifications` (
    `user_id` INTEGER NOT NULL,
    `token_hash` CHAR(64) NOT NULL,
    `expires_at` TIMESTAMP(0) NOT NULL,
    `sent_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uniq_token_hash`(`token_hash`),
    PRIMARY KEY (`user_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
-- Domaines reconnus comme des écoles, stockés en minuscules et sans « @ ».
CREATE TABLE `school_domains` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `domain` VARCHAR(255) NOT NULL,
    `school_name` VARCHAR(150) NOT NULL,

    UNIQUE INDEX `uniq_school_domain`(`domain`),
    PRIMARY KEY (`id`),
    CONSTRAINT `chk_school_domain_format` CHECK (`domain` = LOWER(`domain`) AND `domain` NOT LIKE '%@%')
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `email_verifications` ADD CONSTRAINT `email_verifications_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;
