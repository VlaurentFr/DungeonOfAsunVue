-- Schéma initial : comptes, personnages, campagnes.

CREATE TABLE users (
  id            serial PRIMARY KEY,
  pseudo        text NOT NULL CHECK (length(pseudo) BETWEEN 3 AND 24),
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
-- Pseudo unique sans tenir compte de la casse.
CREATE UNIQUE INDEX users_pseudo_key ON users (lower(pseudo));

-- Fiche d'origine, propriété du joueur, réutilisable dans plusieurs campagnes.
CREATE TABLE characters (
  id         serial PRIMARY KEY,
  owner_id   integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  nom        text NOT NULL,
  data       jsonb NOT NULL,
  version    integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE campaigns (
  id         serial PRIMARY KEY,
  mj_id      integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  nom        text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Joueurs ayant rejoint une campagne (le MJ n'est pas listé ici, il est dans campaigns.mj_id).
CREATE TABLE campaign_members (
  campaign_id integer NOT NULL REFERENCES campaigns (id) ON DELETE CASCADE,
  user_id     integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  joined_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (campaign_id, user_id)
);

-- Copie d'une fiche dans une campagne. Indépendante : aucune synchro automatique.
-- source_character_id sert uniquement à « reporter sur ma fiche » ; base_version détecte
-- si la fiche d'origine a changé depuis la copie.
CREATE TABLE campaign_characters (
  id                  serial PRIMARY KEY,
  campaign_id         integer NOT NULL REFERENCES campaigns (id) ON DELETE CASCADE,
  owner_id            integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  source_character_id integer REFERENCES characters (id) ON DELETE SET NULL,
  base_version        integer NOT NULL,
  data                jsonb NOT NULL,
  updated_at          timestamptz NOT NULL DEFAULT now()
);
