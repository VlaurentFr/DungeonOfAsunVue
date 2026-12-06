-- Invitations : un membre est d'abord « invitation », il devient « membre » quand il accepte.
ALTER TABLE campaign_members ADD COLUMN statut ENUM('invitation', 'membre') NOT NULL DEFAULT 'invitation';
-- Nom de la copie, pour la vue réduite des autres joueurs.
ALTER TABLE campaign_characters ADD COLUMN nom VARCHAR(100) NOT NULL DEFAULT '';
