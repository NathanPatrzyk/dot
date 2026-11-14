import Database from 'better-sqlite3';
import { resolve } from 'path';
import { mkdirSync, existsSync } from 'fs';

export class SqliteConnection {
  private static instance: ReturnType<typeof Database>;
  private static dbPath: string;

  static getInstance(): ReturnType<typeof Database> {
    if (!SqliteConnection.instance) {
      SqliteConnection.dbPath = process.env.DB_PATH || resolve(process.cwd(), 'data', 'dot-backend.db');
      
      const dbDir = resolve(SqliteConnection.dbPath, '..');
      if (!existsSync(dbDir)) {
        mkdirSync(dbDir, { recursive: true });
      }

      SqliteConnection.instance = new Database(SqliteConnection.dbPath);
      SqliteConnection.instance.pragma('journal_mode = WAL');
      SqliteConnection.instance.pragma('foreign_keys = ON');
    }
    return SqliteConnection.instance;
  }

  static close(): void {
    if (SqliteConnection.instance) {
      SqliteConnection.instance.close();
    }
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db: any = SqliteConnection.getInstance();