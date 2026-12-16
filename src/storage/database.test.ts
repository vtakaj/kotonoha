import { DatabaseSync } from 'node:sqlite';
import { exportText } from '../exportText';
import { DEFAULT_SET } from '../phraseSets/defaultSet';
import { attemptRepository } from './attemptRepository';
import { migrate, SCHEMA_VERSION, type Database } from './database';
import { phraseRepository } from './phraseRepository';
import { addPhraseSet, prepareDatabase } from './phraseSets';

function wrap(raw: DatabaseSync): Database {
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

const emptyDatabase = () => wrap(new DatabaseSync(':memory:'));

const version = async (db: Database) =>
  (await db.getAllAsync<{ user_version: number }>('PRAGMA user_version', []))[0].user_version;

const V1_SCHEMA = `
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

async function version1Database(withPhrases: boolean): Promise<Database> {
  const db = emptyDatabase();
  await db.execAsync(V1_SCHEMA);
  if (withPhrases) {
    await db.runAsync('INSERT INTO phrases VALUES (?, ?, ?, ?, ?, ?)', ['p1', 'ひとつ', 'one', 'ja', 'en', '2026-01-01T00:00:00.000Z']);
    await db.runAsync('INSERT INTO phrases VALUES (?, ?, ?, ?, ?, ?)', ['p2', 'ふたつ', 'two', 'ja', 'en', '2026-01-02T00:00:00.000Z']);
    await db.runAsync('INSERT INTO attempts VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
  }
  return db;
}

type Row = {
  id: string;
  native: string;
  target: string;
  nativeLang: string;
  targetLang: string;
  createdAt: string;
  setId: string | null;
};
const rows = (db: Database) =>
  db.getAllAsync<Row>('SELECT id, native, target, nativeLang, targetLang, createdAt, setId FROM phrases ORDER BY rowid', []);

describe('database', () => {
  it('a new database gets the default set', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    expect(SCHEMA_VERSION).toBe(2);
    expect(await version(db)).toBe(2);
    const all = await rows(db);
    expect(all).toHaveLength(30);
    expect(all.every((r) => r.setId === 'default' && r.nativeLang === 'ja' && r.targetLang === 'en')).toBe(true);
    expect(new Set(all.map((r) => r.createdAt)).size).toBe(1);
    expect(new Set(all.map((r) => r.id)).size).toBe(30);
    const listed = await phraseRepository(db).list();
    expect(listed.map((p) => ({ native: p.native, target: p.target }))).toEqual(DEFAULT_SET.phrases);
    expect(listed[0].native).toBe('聞き取れませんでした。もう一度言ってもらえますか');
    expect(listed[29].native).toBe('難しいのは、続けることです');
  });

  it('an existing database keeps its phrases and gets no set', async () => {
    const db = await version1Database(true);
    await prepareDatabase(db);
    expect(await version(db)).toBe(2);
    const all = await rows(db);
    expect(all).toEqual([
      { id: 'p1', native: 'ひとつ', target: 'one', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-01-01T00:00:00.000Z', setId: null },
      { id: 'p2', native: 'ふたつ', target: 'two', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-01-02T00:00:00.000Z', setId: null },
    ]);
    expect(await attemptRepository(db).list()).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z' },
    ]);

    const empty = await version1Database(false);
    await prepareDatabase(empty);
    expect(await version(empty)).toBe(2);
    expect(await rows(empty)).toEqual([]);
  });

  it('a new database can skip the default set', async () => {
    const plain = emptyDatabase();
    await prepareDatabase(plain);
    const skipped = emptyDatabase();
    await prepareDatabase(skipped, { skipDefaultSet: true });
    expect(await version(skipped)).toBe(await version(plain));
    expect(await rows(skipped)).toEqual([]);
    expect(await rows(plain)).toHaveLength(DEFAULT_SET.phrases.length);
    const explicit = emptyDatabase();
    await prepareDatabase(explicit, { skipDefaultSet: false });
    expect(await rows(explicit)).toHaveLength(DEFAULT_SET.phrases.length);
  });

  it('skipping does not touch an existing database', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    await prepareDatabase(db, { skipDefaultSet: true });
    expect(await rows(db)).toHaveLength(DEFAULT_SET.phrases.length);
  });

  it('the set is added once', async () => {
    expect(await migrate(emptyDatabase())).toEqual({ created: true });
    expect(await migrate(await version1Database(false))).toEqual({ created: false });
    const v2 = emptyDatabase();
    await migrate(v2);
    expect(await migrate(v2)).toEqual({ created: false });

    const db = emptyDatabase();
    await prepareDatabase(db);
    await prepareDatabase(db);
    expect(await rows(db)).toHaveLength(30);

    const repo = phraseRepository(db);
    for (const p of await repo.list()) await repo.remove(p.id);
    await prepareDatabase(db);
    expect(await rows(db)).toHaveLength(0);
  });

  it('adding a set is all or none', async () => {
    const raw = emptyDatabase();
    await migrate(raw);
    let inserts = 0;
    const db: Database = {
      ...raw,
      async runAsync(sql, params) {
        if (/INSERT INTO phrases/i.test(sql)) {
          inserts += 1;
          if (inserts === 3) throw new Error('boom');
        }
        return raw.runAsync(sql, params);
      },
    };
    await expect(addPhraseSet(db, DEFAULT_SET)).rejects.toThrow('boom');
    expect(inserts).toBe(3);
    expect(await rows(raw)).toEqual([]);
  });

  it('the phrases of the set are ordinary phrases', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    const repo = phraseRepository(db);
    const list = await repo.list();
    for (const p of list) {
      expect(Object.keys(p).sort()).toEqual(['createdAt', 'id', 'native', 'nativeLang', 'target', 'targetLang']);
    }
    expect(await attemptRepository(db).list()).toEqual([]);

    const attempt = await attemptRepository(db).add(list[2].id, 'ok');
    expect(await attemptRepository(db).list()).toEqual([attempt]);

    await repo.update(list[1].id, { native: '直した', target: 'Fixed.' });
    const after = await repo.list();
    expect(after).toHaveLength(30);
    expect(after[1]).toEqual({ ...list[1], native: '直した', target: 'Fixed.' });
    expect(after.filter((_, i) => i !== 1)).toEqual(list.filter((_, i) => i !== 1));

    expect(exportText(after).split('\n').filter((l) => l !== '')).toHaveLength(30);

    await repo.remove(list[0].id);
    expect(await repo.list()).toHaveLength(29);
  });
});
