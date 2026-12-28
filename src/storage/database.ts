// The part of expo-sqlite's SQLiteDatabase that the gateway uses. Unit tests supply the same shape on node:sqlite,
// so the SQL below is the SQL that ships.
export interface Database {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params: (string | number | null)[]): Promise<unknown>;
  getAllAsync<T>(sql: string, params: (string | number)[]): Promise<T[]>;
}

export const DATABASE_NAME = 'kotonoha.db';
export const SCHEMA_VERSION = 14;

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

// Version 5: the tags of phrase sets, with the first tags of the two sets (spec 044).
const SCHEMA_V5 = `
CREATE TABLE set_tags (setId TEXT NOT NULL, tag TEXT NOT NULL, position INTEGER NOT NULL, PRIMARY KEY (setId, tag));
INSERT INTO set_tags (setId, tag, position) VALUES ('default', 'ビジネス', 0), ('default', '会議', 1);
INSERT INTO set_tags (setId, tag, position) VALUES ('chunks-1', 'ビジネス', 0), ('chunks-1', '日常', 1);
PRAGMA user_version = 5;
`;

// Version 6: no table or column changes; the 24 phrases of twelve more patterns are added by prepareDatabase (spec 045).
const SCHEMA_V6 = `
PRAGMA user_version = 6;
`;

// Version 7: the phrase sets that are off (spec 047). A set is off when its id is here.
const SCHEMA_V7 = `
CREATE TABLE set_off (setId TEXT PRIMARY KEY NOT NULL);
PRAGMA user_version = 7;
`;

// Version 8: the phrase sets of the learner's own (spec 049). Their phrases have the id in setId; their tags and OFF are in set_tags and set_off.
const SCHEMA_V8 = `
CREATE TABLE phrase_sets (id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, createdAt TEXT NOT NULL);
PRAGMA user_version = 8;
`;

// Version 9: no table or column changes; the 71 phrases of eight more sets, their tags and OFF rows are added by prepareDatabase (spec 094).
const SCHEMA_V9 = `
PRAGMA user_version = 9;
`;

// Version 10: no table or column changes; the 10 phrases of one more set, its tag and OFF row are added by prepareDatabase (spec 096).
const SCHEMA_V10 = `
PRAGMA user_version = 10;
`;

// Version 11: how long each card was shown before its mark, in milliseconds (R-31). Attempts saved before hold NULL: no time.
// SQLite has no ADD COLUMN IF NOT EXISTS: the column is added only when it is not there, so the step can run again.
const SCHEMA_V11 = (addColumn: boolean) => `
${addColumn ? 'ALTER TABLE attempts ADD COLUMN durationMs INTEGER;' : ''}
PRAGMA user_version = 11;
`;

// Version 12: no table or column changes; the 70 phrases of seven more sets, their tags and OFF rows are added by prepareDatabase (spec 145).
const SCHEMA_V12 = `
PRAGMA user_version = 12;
`;

// Version 13: no table or column changes; the 10 phrases of five more patterns of the chunk set are added by prepareDatabase (spec 157).
const SCHEMA_V13 = `
PRAGMA user_version = 13;
`;

// Version 14: the steps of a scene practised (spec 177, #730): per scene and step, how many practices of it ended with a
// mark and when the last one did. A row is added by the first such practice; nothing is locked by it. IF NOT EXISTS, as
// version 11 checks its column, so the step can run again.
const SCHEMA_V14 = `
CREATE TABLE IF NOT EXISTS step_progress (
  sceneId TEXT NOT NULL,
  stepId TEXT NOT NULL,
  count INTEGER NOT NULL,
  lastAt TEXT NOT NULL,
  PRIMARY KEY (sceneId, stepId)
);
PRAGMA user_version = 14;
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
  if (current < 5) {
    await db.execAsync(SCHEMA_V5);
  }
  if (current < 6) {
    await db.execAsync(SCHEMA_V6);
  }
  if (current < 7) {
    await db.execAsync(SCHEMA_V7);
  }
  if (current < 8) {
    await db.execAsync(SCHEMA_V8);
  }
  if (current < 9) {
    await db.execAsync(SCHEMA_V9);
  }
  if (current < 10) {
    await db.execAsync(SCHEMA_V10);
  }
  if (current < 11) {
    const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(attempts)', []);
    await db.execAsync(SCHEMA_V11(!columns.some((c) => c.name === 'durationMs')));
  }
  if (current < 12) {
    await db.execAsync(SCHEMA_V12);
  }
  if (current < 13) {
    await db.execAsync(SCHEMA_V13);
  }
  if (current < 14) {
    await db.execAsync(SCHEMA_V14);
  }
  return { created: current < 1 };
}
