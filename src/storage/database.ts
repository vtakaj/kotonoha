// The part of expo-sqlite's SQLiteDatabase that the gateway uses. Unit tests supply the same shape on node:sqlite,
// so the SQL below is the SQL that ships.
export interface Database {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params: (string | number)[]): Promise<unknown>;
  getAllAsync<T>(sql: string, params: (string | number)[]): Promise<T[]>;
}

export const DATABASE_NAME = 'kotonoha.db';
export const SCHEMA_VERSION = 4;

const SCHEMA_V1 = `
CREATE TABLE phrases (
  id TEXT PRIMARY KEY NOT NULL,
  native TEXT NOT NULL,
  target TEXT NOT NULL,
  nativeLang TEXT NOT NULL,
  targetLang TEXT NOT NULL,
  createdAt TEXT NOT NULL
);
CREATE TABLE attempts (
  id TEXT PRIMARY KEY NOT NULL,
  phraseId TEXT NOT NULL,
  result TEXT NOT NULL CHECK (result IN ('ok', 'ng')),
  at TEXT NOT NULL
);
CREATE INDEX attempts_phraseId ON attempts (phraseId);
PRAGMA user_version = 1;
`;

// Version 2: which phrase set a phrase came from (spec 032). Existing rows hold NULL.
const SCHEMA_V2 = `
ALTER TABLE phrases ADD COLUMN setId TEXT;
PRAGMA user_version = 2;
`;

// Version 3: which pattern of a chunk set a phrase belongs to (spec 034). Existing rows hold NULL.
const SCHEMA_V3 = `
ALTER TABLE phrases ADD COLUMN chunkId TEXT;
PRAGMA user_version = 3;
`;

// Version 4: settings, a key with a text value (spec 040).
const SCHEMA_V4 = `
CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
PRAGMA user_version = 4;
`;

// `created` is true only when the database was empty (version 0) before the call.
export async function migrate(db: Database): Promise<{ created: boolean }> {
  const rows = await db.getAllAsync<{ user_version: number }>('PRAGMA user_version', []);
  const current = rows[0]?.user_version ?? 0;
  if (current < 1) {
    await db.execAsync(SCHEMA_V1);
  }
  if (current < 2) {
    await db.execAsync(SCHEMA_V2);
  }
  if (current < 3) {
    await db.execAsync(SCHEMA_V3);
  }
  if (current < 4) {
    await db.execAsync(SCHEMA_V4);
  }
  return { created: current < 1 };
}
