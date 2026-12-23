-- AlterTable
-- false seulement pour un combat clos par un redémarrage du serveur (nul) ; un forfait reste une fin normale.
ALTER TABLE `battles` ADD COLUMN `normal_finish` BOOLEAN NOT NULL DEFAULT true;
