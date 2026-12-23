-- Domaines d'écoles connus mais refusés à l'inscription.
-- La liste vient du projet swot de JetBrains : certains domaines y sont explicitement refusés
-- (adresses d'anciens élèves, de personnel, domaines abusés), et Studex refuse en plus
-- les académies (ac-*.fr), dont les adresses sont surtout celles des enseignants et du rectorat.
-- Garder ces domaines en base, marqués bloqués, plutôt que de les omettre :
-- un sous-domaine bloqué (alumni.ecole.fr) l'emporte sur son parent accepté (ecole.fr),
-- et un admin peut lever un blocage sans relancer l'import.

-- AlterTable
ALTER TABLE `school_domains` ADD COLUMN `blocked` BOOLEAN NOT NULL DEFAULT false;
