import { DatabaseSync } from 'node:sqlite';
import { CHUNK_SET } from '../phraseSets/chunkSet';
import { DEFAULT_SET } from '../phraseSets/defaultSet';
import { HEALTH_SET } from '../phraseSets/healthSet';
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

// The shipped steps up to version `last`; the later ones are held back.
async function migratedTo(last: number): Promise<Database> {
  const db = wrapDatabase(new DatabaseSync(':memory:'));
  const heldBack: Database = {
    ...db,
    async execAsync(sql) {
      const to = /user_version = (\d+)/.exec(sql);
      if (to && Number(to[1]) > last) return;
      await db.execAsync(sql);
    },
  };
  await migrate(heldBack);
  return db;
}

// A device left at version 10 (the schema only), before the time of a card was recorded (R-31).
export const versionTenDatabase = () => migratedTo(10);

// A device left at version 9: the shipped steps run, with the later ones held back, then the
// calls prepareDatabase made at version 9. It has no phrase, tag or OFF row of 体調が悪いとき.
export async function versionNineDatabase(): Promise<Database> {
  const db = await migratedTo(9);
  const rows = await db.getAllAsync<{ user_version: number }>('PRAGMA user_version', []);
  if (rows[0]?.user_version !== 9) throw new Error(`expected version 9, got ${rows[0]?.user_version}`);
  await addChunkSet(db, CHUNK_SET);
  await addMoreSets(db, MORE_SETS);
  await addPhraseSet(db, DEFAULT_SET);
  return db;
}

// A device left at version 11: the shipped steps up to 11, then the calls prepareDatabase made at version 11.
// It has no phrase, tag or OFF row of the seven sets of spec 145.
export async function versionElevenDatabase(): Promise<Database> {
  const db = await migratedTo(11);
  await addChunkSet(db, CHUNK_SET);
  await addMoreSets(db, MORE_SETS);
  await addMoreSets(db, [HEALTH_SET]);
  await addPhraseSet(db, DEFAULT_SET);
  return db;
}

export async function createTestDatabase(): Promise<Database> {
  const db = wrapDatabase(new DatabaseSync(':memory:'));
  await migrate(db);
  return db;
}
