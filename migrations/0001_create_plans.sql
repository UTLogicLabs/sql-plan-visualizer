CREATE TABLE plans (
  id TEXT PRIMARY KEY,
  raw_text TEXT NOT NULL,
  dialect TEXT NOT NULL CHECK (dialect IN ('postgres', 'sqlite')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_plans_created_at ON plans(created_at);
