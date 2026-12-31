-- Suppression de compte (règle 10) : prévenir les joueurs remboursés quand une carte étudiante disparaît.

-- AlterTable
-- coins : montant remboursé. La notification ne dit pas de quelle carte il s'agit : son nom est une donnée personnelle effacée.
ALTER TABLE `notifications` ADD COLUMN `coins` INTEGER NULL,
    MODIFY `type` ENUM('rarity_unlocked', 'card_refunded') NOT NULL;
