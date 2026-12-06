-- Up Migration

-- The fingerprint (SHA-256, hex) of each player's secret token. The token itself is never stored.
-- NULL for players created before tokens existed: they claim a token at their next session.
ALTER TABLE players ADD COLUMN token_hash text NULL CHECK (token_hash IS NULL OR char_length(token_hash) = 64);

-- Down Migration

ALTER TABLE players DROP COLUMN token_hash;
