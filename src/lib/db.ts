import { createClient, type Client } from "@libsql/client";

let client: Client | undefined;
let ready: Promise<void> | undefined;

function raw(): Client {
  client ??= createClient({
    // Falls back to a local SQLite file for development when Turso is not configured.
    url: process.env.TURSO_DATABASE_URL || "file:local.db",
    authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  });
  return client;
}

/** Returns a client with the schema ensured (mirrors db/schema.sql). */
export async function db(): Promise<Client> {
  ready ??= raw()
    .batch(
      [
        `CREATE TABLE IF NOT EXISTS users (
           uid TEXT PRIMARY KEY,
           display_name TEXT NOT NULL,
           total_stardust INTEGER NOT NULL DEFAULT 0,
           created_at TEXT NOT NULL DEFAULT (datetime('now'))
         )`,
        `CREATE TABLE IF NOT EXISTS attempts (
           id INTEGER PRIMARY KEY AUTOINCREMENT,
           uid TEXT NOT NULL,
           launch_date TEXT NOT NULL,
           paper_id TEXT NOT NULL,
           stage INTEGER NOT NULL,
           task INTEGER NOT NULL,
           score REAL NOT NULL,
           stardust INTEGER NOT NULL,
           answers TEXT NOT NULL,
           feedback TEXT,
           created_at TEXT NOT NULL DEFAULT (datetime('now')),
           UNIQUE (uid, launch_date, stage, task)
         )`,
        // Preserve the legacy table while copying its records into paper-specific storage.
        `CREATE TABLE IF NOT EXISTS mission_attempts (
           id INTEGER PRIMARY KEY AUTOINCREMENT,
           uid TEXT NOT NULL, launch_date TEXT NOT NULL, paper_id TEXT NOT NULL,
           stage INTEGER NOT NULL, task INTEGER NOT NULL, score REAL NOT NULL,
           stardust INTEGER NOT NULL, answers TEXT NOT NULL, feedback TEXT,
           created_at TEXT NOT NULL DEFAULT (datetime('now')),
           UNIQUE (uid, launch_date, paper_id, stage, task)
         )`,
        `INSERT OR IGNORE INTO mission_attempts (uid, launch_date, paper_id, stage, task, score, stardust, answers, feedback, created_at)
         SELECT uid, launch_date, paper_id, stage, task, score, stardust, answers, feedback, created_at FROM attempts`,
        `CREATE INDEX IF NOT EXISTS idx_mission_attempts_uid ON mission_attempts (uid, launch_date, paper_id)`,
        `CREATE INDEX IF NOT EXISTS idx_users_stardust ON users (total_stardust DESC)`,
        `CREATE INDEX IF NOT EXISTS idx_attempts_uid ON attempts (uid, launch_date)`,
      ],
      "write"
    )
    .then(() => undefined)
    .catch((e) => {
      ready = undefined;
      throw e;
    });
  await ready;
  return raw();
}
