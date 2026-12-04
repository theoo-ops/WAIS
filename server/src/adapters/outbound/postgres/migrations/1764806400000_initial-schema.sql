-- Up Migration

-- Players are anonymous: a UUID, a display name and an avatar. The name limit (14) matches the client input,
-- the HTTP schema and the domain (all count UTF-16 code units there; char_length counts code points, which is
-- never more, so anything the app accepts passes this check).
CREATE TABLE players (
  id          uuid        PRIMARY KEY,
  name        text        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 14),
  avatar      text        NOT NULL CHECK (avatar IN ('boy', 'girl')),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- One GameProgress aggregate per player. Money is integer pesos. `version` drives optimistic concurrency.
CREATE TABLE progress (
  player_id    uuid        PRIMARY KEY REFERENCES players (id) ON DELETE CASCADE,
  wallet       integer     NOT NULL CHECK (wallet >= 0),
  xp           integer     NOT NULL CHECK (xp >= 0),
  trip_budget  integer     NULL CHECK (trip_budget >= 0),
  week_budget  integer     NULL CHECK (week_budget >= 0),
  villain      text        NULL,
  broke_seen   boolean     NOT NULL DEFAULT false,
  last_played  timestamptz NULL,
  caught       jsonb       NOT NULL,
  wants        jsonb       NOT NULL,
  envelopes    jsonb       NOT NULL,
  version      integer     NOT NULL CHECK (version >= 1)
);

-- Unlocked / completed sets and the best stars, one row per place the player has reached.
-- stars is NULL until the place has a result (a 0-star result is stored as 0).
CREATE TABLE place_progress (
  player_id  uuid     NOT NULL REFERENCES progress (player_id) ON DELETE CASCADE,
  place_id   text     NOT NULL CHECK (place_id IN ('grocery', 'home', 'cafe', 'mall', 'bank', 'townhall')),
  unlocked   boolean  NOT NULL DEFAULT false,
  completed  boolean  NOT NULL DEFAULT false,
  stars      smallint NULL CHECK (stars BETWEEN 0 AND 3),
  PRIMARY KEY (player_id, place_id),
  CHECK (NOT completed OR unlocked)
);

CREATE TABLE player_badges (
  player_id  uuid        NOT NULL REFERENCES progress (player_id) ON DELETE CASCADE,
  badge      text        NOT NULL,
  earned_at  timestamptz NOT NULL,
  PRIMARY KEY (player_id, badge)
);

-- Down Migration

DROP TABLE player_badges;
DROP TABLE place_progress;
DROP TABLE progress;
DROP TABLE players;
