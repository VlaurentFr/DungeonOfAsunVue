-- Résumé public d'une copie (rang, PV max, PA max), visible des autres joueurs de la campagne.
-- Calculé et envoyé par le propriétaire : les règles de calcul vivent dans le front.
ALTER TABLE campaign_characters ADD COLUMN resume JSON NULL;
