CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  login TEXT NOT NULL UNIQUE,
  salt TEXT NOT NULL,
  verifier TEXT NOT NULL,
  -- Grows with every saved record, so a device can ask "what is new since N".
  seq INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

-- One-time links that let a person choose a login and password. Only `pnpm invite` creates them.
CREATE TABLE invites (
  token_hash TEXT PRIMARY KEY,
  -- Set: a new password for this account. Empty: a new account.
  login TEXT,
  expires_at INTEGER NOT NULL
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  expires_at INTEGER NOT NULL
);

-- One row per block, session, note, desire or setting (state/records.ts). A NULL value means deleted.
CREATE TABLE records (
  user_id INTEGER NOT NULL REFERENCES users(id),
  key TEXT NOT NULL,
  value TEXT,
  seq INTEGER NOT NULL,
  PRIMARY KEY (user_id, key)
) WITHOUT ROWID;
CREATE INDEX records_by_seq ON records (user_id, seq);

-- Wrong passwords, to slow down guessing.
CREATE TABLE attempts (ip TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX attempts_by_ip ON attempts (ip, at);
