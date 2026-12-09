// The part of expo-sqlite's SQLiteDatabase that the gateway uses. Unit tests supply the same shape on node:sqlite,
// so the SQL below is the SQL that ships.
export interface Database {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params: (string | number)[]): Promise<unknown>;
  getAllAsync<T>(sql: string, params: (string | number)[]): Promise<T[]>;
}

export const DATABASE_NAME = 'kotonoha.db';
export const SCHEMA_VERSION = 1;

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
PRAGMA user_version = ${SCHEMA_VERSION};
`;

export async function migrate(db: Database): Promise<void> {
  const rows = await db.getAllAsync<{ user_version: number }>('PRAGMA user_version', []);
  if ((rows[0]?.user_version ?? 0) < 1) {
    await db.execAsync(SCHEMA_V1);
  }
}
