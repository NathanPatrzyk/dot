import { DatabaseSync } from "node:sqlite";

export function createDatabase(path: string): DatabaseSync {
  const db = new DatabaseSync(path);

  // ponytail: single-user local DB, no categories/userId; add tables+FK when multi-user lands
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      is_completed INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      deleted_at INTEGER
    )
  `);

  return db;
}
