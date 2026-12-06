-- Schéma initial (MySQL / MariaDB) : comptes, personnages, campagnes.
-- Le pseudo est unique sans tenir compte de la casse grâce à la collation utf8mb4_general_ci.

CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  pseudo        VARCHAR(24) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (CHAR_LENGTH(pseudo) BETWEEN 3 AND 24)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Fiche d'origine, propriété du joueur, réutilisable dans plusieurs campagnes.
CREATE TABLE characters (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  owner_id   INT NOT NULL,
  nom        VARCHAR(100) NOT NULL,
  data       JSON NOT NULL,
  version    INT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE campaigns (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  mj_id      INT NOT NULL,
  nom        VARCHAR(100) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (mj_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Joueurs ayant rejoint une campagne (le MJ n'est pas listé ici, il est dans campaigns.mj_id).
CREATE TABLE campaign_members (
  campaign_id INT NOT NULL,
  user_id     INT NOT NULL,
  joined_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (campaign_id, user_id),
  FOREIGN KEY (campaign_id) REFERENCES campaigns (id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Copie d'une fiche dans une campagne. Indépendante : aucune synchro automatique.
-- source_character_id sert uniquement à « reporter sur ma fiche » ; base_version détecte
-- si la fiche d'origine a changé depuis la copie.
CREATE TABLE campaign_characters (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  campaign_id         INT NOT NULL,
  owner_id            INT NOT NULL,
  source_character_id INT NULL,
  base_version        INT NOT NULL,
  data                JSON NOT NULL,
  updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (campaign_id) REFERENCES campaigns (id) ON DELETE CASCADE,
  FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE,
  FOREIGN KEY (source_character_id) REFERENCES characters (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
