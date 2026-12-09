-- Turso / libSQL schema. The app also creates these tables automatically on first use (src/lib/db.ts).
-- Apply manually with:  turso db shell <db-name> < db/schema.sql

CREATE TABLE IF NOT EXISTS users (
  uid            TEXT PRIMARY KEY,               -- Firebase uid
  display_name   TEXT NOT NULL,
  total_stardust INTEGER NOT NULL DEFAULT 0,     -- sum of attempts.stardust, powers "Deepest in Space"
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS attempts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  uid         TEXT NOT NULL,
  launch_date TEXT NOT NULL,                     -- UTC date of the daily launch, YYYY-MM-DD
  paper_id    TEXT NOT NULL,                     -- id of the paper in src/content
  stage       INTEGER NOT NULL,                  -- 0..2 (galaxy)
  task        INTEGER NOT NULL,                  -- 0..2 (formation)
  score       REAL NOT NULL,                     -- 0..1
  stardust    INTEGER NOT NULL,
  answers     TEXT NOT NULL,                     -- JSON: the student's picks / text
  feedback    TEXT,                              -- JSON: per-box results and Gemini grades
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (uid, launch_date, stage, task)
);

CREATE INDEX IF NOT EXISTS idx_users_stardust ON users (total_stardust DESC);
CREATE INDEX IF NOT EXISTS idx_attempts_uid ON attempts (uid, launch_date);

-- Multi-mission records. Legacy daily records are retained and copied without overwriting.
CREATE TABLE IF NOT EXISTS mission_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  uid TEXT NOT NULL, launch_date TEXT NOT NULL, paper_id TEXT NOT NULL,
  stage INTEGER NOT NULL, task INTEGER NOT NULL, score REAL NOT NULL,
  stardust INTEGER NOT NULL, answers TEXT NOT NULL, feedback TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (uid, launch_date, paper_id, stage, task)
);
INSERT OR IGNORE INTO mission_attempts (uid, launch_date, paper_id, stage, task, score, stardust, answers, feedback, created_at)
SELECT uid, launch_date, paper_id, stage, task, score, stardust, answers, feedback, created_at FROM attempts;
CREATE INDEX IF NOT EXISTS idx_mission_attempts_uid ON mission_attempts (uid, launch_date, paper_id);
