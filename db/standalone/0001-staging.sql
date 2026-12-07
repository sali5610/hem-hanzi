-- Apply ONLY to a dedicated standalone staging D1, never the existing Sites DB.
CREATE TABLE IF NOT EXISTS hh_auth_sessions (
  token_hash TEXT PRIMARY KEY NOT NULL,
  subject TEXT NOT NULL,
  client_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS hh_auth_expiry ON hh_auth_sessions(expires_at);
CREATE TABLE IF NOT EXISTS player_saves (
  owner TEXT PRIMARY KEY NOT NULL,
  revision INTEGER NOT NULL,
  payload TEXT NOT NULL,
  mutation TEXT NOT NULL
);
