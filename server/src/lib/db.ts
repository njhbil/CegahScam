import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

// SQLite bawaan Node: seluruh database ada di satu file di DATA_DIR.
const dataDir = path.resolve(process.env.DATA_DIR || "data");
mkdirSync(dataDir, { recursive: true });

export const db = new DatabaseSync(path.join(dataDir, "cegahscam.db"));

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
`);

// Database lama belum punya kolom akun Google.
const hasGoogleColumn = db.prepare("PRAGMA table_info(users)").all().some((column) => column.name === "google_sub");
if (!hasGoogleColumn) db.exec("ALTER TABLE users ADD COLUMN google_sub TEXT");
db.exec("CREATE UNIQUE INDEX IF NOT EXISTS users_google_sub ON users (google_sub)");

db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
