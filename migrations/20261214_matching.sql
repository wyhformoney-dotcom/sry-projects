-- Optional pre-provisioning. The authenticated save paths also initialize these tables.
CREATE TABLE IF NOT EXISTS studio_matching (
  id INTEGER PRIMARY KEY REFERENCES developer_profiles(account_id) ON DELETE CASCADE,
  data TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS partner_matching (
  id INTEGER PRIMARY KEY REFERENCES partner_profiles(account_id) ON DELETE CASCADE,
  data TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS game_matching (
  id INTEGER PRIMARY KEY REFERENCES games(id) ON DELETE CASCADE,
  data TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
