import { DatabaseSync } from 'node:sqlite';
import { CHUNK_SET } from '../phraseSets/chunkSet';
import { DEFAULT_SET } from '../phraseSets/defaultSet';
import { MORE_SETS } from '../phraseSets/moreSets';
import { migrate, type Database } from './database';
import { addChunkSet, addMoreSets, addPhraseSet } from './phraseSets';

// An in-memory database with the shipped schema, for unit tests (Node has no native expo-sqlite).
export function wrapDatabase(raw: DatabaseSync): Database {
  return {
    async execAsync(sql) {
      raw.exec(sql);
    },
    async runAsync(sql, params) {
      return raw.prepare(sql).run(...params);
    },
    async getAllAsync<T>(sql: string, params: (string | number)[]) {
      return raw.prepare(sql).all(...params) as T[];
    },
  };
}

// A device left at version 9: the shipped steps run, with the one that sets user_version = 10 held back, then the
// calls prepareDatabase made at version 9. It has no phrase, tag or OFF row of 体調が悪いとき.
export async function versionNineDatabase(): Promise<Database> {
  const db = wrapDatabase(new DatabaseSync(':memory:'));
  const heldBack: Database = {
    ...db,
    async execAsync(sql) {
      if (sql.includes('user_version = 10')) return;
      await db.execAsync(sql);
    },
  };
  await migrate(heldBack);
  const rows = await db.getAllAsync<{ user_version: number }>('PRAGMA user_version', []);
  if (rows[0]?.user_version !== 9) throw new Error(`expected version 9, got ${rows[0]?.user_version}`);
  await addChunkSet(db, CHUNK_SET);
  await addMoreSets(db, MORE_SETS);
  await addPhraseSet(db, DEFAULT_SET);
  return db;
}

export async function createTestDatabase(): Promise<Database> {
  const db = wrapDatabase(new DatabaseSync(':memory:'));
  await migrate(db);
  return db;
}
