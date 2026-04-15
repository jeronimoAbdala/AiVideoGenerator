/**
 * Waitlist database — SQLite via better-sqlite3.
 * The DB file is created at /data/waitlist.db (created alongside landing/).
 * On first run the table is auto-created.
 */
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_DIR  = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'waitlist.db');

// Ensure the data directory exists
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);

    // Enable WAL mode for better concurrent performance
    _db.pragma('journal_mode = WAL');

    _db.exec(`
      CREATE TABLE IF NOT EXISTS waitlist (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        email      TEXT    NOT NULL UNIQUE,
        name       TEXT,
        source     TEXT    DEFAULT 'landing',
        created_at TEXT    NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist(email);
      CREATE INDEX IF NOT EXISTS idx_waitlist_created ON waitlist(created_at);
    `);
  }
  return _db;
}

export interface WaitlistEntry {
  id: number;
  email: string;
  name: string | null;
  source: string;
  created_at: string;
}

export const waitlistDb = {
  /**
   * Add an email to the waitlist. Returns the inserted row.
   * Throws if email already exists.
   */
  add(email: string, name?: string, source = 'landing'): WaitlistEntry {
    const db   = getDb();
    const stmt = db.prepare(`
      INSERT INTO waitlist (email, name, source) VALUES (?, ?, ?)
    `);
    const result = stmt.run(email.toLowerCase().trim(), name?.trim() || null, source);
    return db.prepare('SELECT * FROM waitlist WHERE id = ?').get(result.lastInsertRowid) as WaitlistEntry;
  },

  /** Check if email already exists */
  exists(email: string): boolean {
    const db = getDb();
    const row = db.prepare('SELECT 1 FROM waitlist WHERE email = ?').get(email.toLowerCase().trim());
    return !!row;
  },

  /** Return total count of waitlist signups */
  count(): number {
    const db  = getDb();
    const row = db.prepare('SELECT COUNT(*) as n FROM waitlist').get() as { n: number };
    return row.n;
  },
};
