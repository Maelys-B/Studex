-- Suppression de compte (règle 10) : le joueur la demande, le compte est effacé à la fin d'un délai.

-- AlterTable
-- Vide : compte normal. Remplie : date de la demande, le délai part de là.
ALTER TABLE `users` ADD COLUMN `deletion_requested_at` TIMESTAMP(0) NULL;
