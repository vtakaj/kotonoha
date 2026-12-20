import { DatabaseSync } from 'node:sqlite';
import { exportText } from '../exportText';
import { CHUNK_SET } from '../phraseSets/chunkSet';
import { DEFAULT_SET } from '../phraseSets/defaultSet';
import { attemptRepository } from './attemptRepository';
import { chunkPhrases } from './chunkSets';
import { migrate, SCHEMA_VERSION, type Database } from './database';
import { phraseRepository } from './phraseRepository';
import { phraseSetRepository } from './phraseSetRepository';
import { addChunkSet, addPhraseSet, CHUNKS_ADDED_IN_V6, prepareDatabase } from './phraseSets';

import { wrapDatabase } from './testDatabase';

const emptyDatabase = () => wrapDatabase(new DatabaseSync(':memory:'));
// A new database gets both sets (specs 032 and 034).
const BOTH_SETS = DEFAULT_SET.phrases.length + CHUNK_SET.chunks.flatMap((c) => c.phrases).length;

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

const V2_SCHEMA = `${V1_SCHEMA}
ALTER TABLE phrases ADD COLUMN setId TEXT;
PRAGMA user_version = 2;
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
    expect(SCHEMA_VERSION).toBe(8);
    expect(await version(db)).toBe(8);
    const all = await rows(db);
    expect(all).toHaveLength(94);
    const listed = await phraseRepository(db).list();
    const defaultIds = new Set(listed.slice(0, 30).map((p) => p.id));
    const mine = all.filter((r) => defaultIds.has(r.id));
    expect(mine).toHaveLength(30);
    expect(mine.every((r) => r.setId === 'default' && r.nativeLang === 'ja' && r.targetLang === 'en')).toBe(true);
    expect(new Set(mine.map((r) => r.createdAt)).size).toBe(1);
    expect(new Set(all.map((r) => r.id)).size).toBe(94);
    expect(listed.slice(0, 30).map((p) => ({ native: p.native, target: p.target }))).toEqual(DEFAULT_SET.phrases);
    expect(listed[0].native).toBe('聞き取れませんでした。もう一度言ってもらえますか');
    expect(listed[29].native).toBe('難しいのは、続けることです');
  });

  it('a new database gets the chunk set and the default set', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    expect(await version(db)).toBe(8);
    const columns = await db.getAllAsync<{ id: string; chunkId: string | null; setId: string | null }>(
      'SELECT id, chunkId, setId FROM phrases',
      [],
    );
    expect(columns).toHaveLength(94);
    const listed = await phraseRepository(db).list();
    expect(listed).toHaveLength(94);
    const byId = new Map(columns.map((c) => [c.id, c]));
    const first30 = listed.slice(0, 30);
    expect(first30.map((p) => ({ native: p.native, target: p.target }))).toEqual(DEFAULT_SET.phrases);
    expect(first30.every((p) => byId.get(p.id)?.chunkId === null && byId.get(p.id)?.setId === 'default')).toBe(true);

    const expected = CHUNK_SET.chunks.flatMap((c) => c.phrases.map((p) => ({ chunkId: c.id, ...p })));
    const rest = listed.slice(30);
    expect(rest.map((p) => ({ native: p.native, target: p.target }))).toEqual(
      expected.map(({ native, target }) => ({ native, target })),
    );
    expect(rest.map((p) => byId.get(p.id)?.chunkId)).toEqual(expected.map((e) => e.chunkId));
    expect(rest.every((p) => byId.get(p.id)?.setId === 'chunks-1')).toBe(true);
    expect(rest[0].target).toBe("I'm about to make a call.");
    expect(rest[39].target).toBe("Let's wrap up the demo and move on to questions.");
    expect(new Set(rest.map((p) => p.createdAt)).size).toBe(1);
  });

  it('an existing database keeps its phrases and gets the chunk set', async () => {
    const db = emptyDatabase();
    await db.execAsync(V2_SCHEMA);
    await db.runAsync('INSERT INTO phrases VALUES (?, ?, ?, ?, ?, ?, ?)', ['p1', 'ひとつ', 'one', 'ja', 'en', '2026-01-01T00:00:00.000Z', 'default']);
    await db.runAsync('INSERT INTO phrases VALUES (?, ?, ?, ?, ?, ?, NULL)', ['p2', 'ふたつ', 'two', 'ja', 'en', '2026-01-02T00:00:00.000Z']);
    await db.runAsync('INSERT INTO attempts VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
    await prepareDatabase(db);
    expect(await version(db)).toBe(8);
    const all = await db.getAllAsync<Row & { chunkId: string | null }>(
      'SELECT id, native, target, nativeLang, targetLang, createdAt, setId, chunkId FROM phrases ORDER BY rowid',
      [],
    );
    expect(all).toHaveLength(66);
    expect(all.slice(0, 2)).toEqual([
      { id: 'p1', native: 'ひとつ', target: 'one', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-01-01T00:00:00.000Z', setId: 'default', chunkId: null },
      { id: 'p2', native: 'ふたつ', target: 'two', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-01-02T00:00:00.000Z', setId: null, chunkId: null },
    ]);
    expect(all.slice(2).map((r) => ({ setId: r.setId, chunkIdIsNull: r.chunkId === null }))).toEqual(
      Array(64).fill({ setId: 'chunks-1', chunkIdIsNull: false }),
    );
    expect(all.filter((r) => r.setId === 'default')).toHaveLength(1);
    expect(await attemptRepository(db).list()).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z' },
    ]);

    const v1 = await version1Database(true);
    await prepareDatabase(v1);
    expect(await version(v1)).toBe(8);
    const v1Rows = await v1.getAllAsync<Row & { chunkId: string | null }>(
      'SELECT id, native, target, nativeLang, targetLang, createdAt, setId, chunkId FROM phrases ORDER BY rowid',
      [],
    );
    expect(v1Rows).toHaveLength(66);
    expect(v1Rows.slice(0, 2)).toEqual([
      { id: 'p1', native: 'ひとつ', target: 'one', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-01-01T00:00:00.000Z', setId: null, chunkId: null },
      { id: 'p2', native: 'ふたつ', target: 'two', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-01-02T00:00:00.000Z', setId: null, chunkId: null },
    ]);
    expect(v1Rows.slice(2).map((r) => ({ setId: r.setId, chunkIdIsNull: r.chunkId === null }))).toEqual(
      Array(64).fill({ setId: 'chunks-1', chunkIdIsNull: false }),
    );

    const empty = await version1Database(false);
    await prepareDatabase(empty);
    expect(await version(empty)).toBe(8);
    const emptyRows = await rows(empty);
    expect(emptyRows).toHaveLength(64);
    expect(emptyRows.every((r) => r.setId === 'chunks-1')).toBe(true);
  });

  it('version 4 adds settings', async () => {
    const db = emptyDatabase();
    await migrate(db);
    expect(await version(db)).toBe(8);
    const columns = await db.getAllAsync<{ name: string; type: string; notnull: number; pk: number }>(
      "SELECT name, type, \"notnull\", pk FROM pragma_table_info('settings') ORDER BY cid",
      [],
    );
    expect(columns).toEqual([
      { name: 'key', type: 'TEXT', notnull: 1, pk: 1 },
      { name: 'value', type: 'TEXT', notnull: 1, pk: 0 },
    ]);
    expect(await db.getAllAsync('SELECT key, value FROM settings', [])).toEqual([]);
  });

  it('version 3 to 4 keeps rows and adds no set', async () => {
    const db = emptyDatabase();
    await db.execAsync(`${V2_SCHEMA}\nALTER TABLE phrases ADD COLUMN chunkId TEXT;\nPRAGMA user_version = 3;`);
    await db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)', [
      'p1',
      'ひとつ',
      'one',
      'ja',
      'en',
      '2026-01-01T00:00:00.000Z',
    ]);
    await db.runAsync('INSERT INTO attempts VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
    await prepareDatabase(db);
    expect(await version(db)).toBe(8);
    expect((await rows(db)).map((r) => r.id)).toEqual(['p1']);
    expect(await attemptRepository(db).list()).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z' },
    ]);
    expect(await db.getAllAsync('SELECT key, value FROM settings', [])).toEqual([]);
  });

  const FIRST_TAGS = [
    { setId: 'chunks-1', tag: 'ビジネス', position: 0 },
    { setId: 'chunks-1', tag: '日常', position: 1 },
    { setId: 'default', tag: 'ビジネス', position: 0 },
    { setId: 'default', tag: '会議', position: 1 },
  ];
  const tagRows = (db: Database) =>
    db.getAllAsync('SELECT setId, tag, position FROM set_tags ORDER BY setId, position', []);

  it('version 5 adds set tags', async () => {
    const db = emptyDatabase();
    await migrate(db);
    expect(await version(db)).toBe(8);
    const columns = await db.getAllAsync<{ name: string; type: string; notnull: number; pk: number }>(
      "SELECT name, type, \"notnull\", pk FROM pragma_table_info('set_tags') ORDER BY cid",
      [],
    );
    expect(columns).toEqual([
      { name: 'setId', type: 'TEXT', notnull: 1, pk: 1 },
      { name: 'tag', type: 'TEXT', notnull: 1, pk: 2 },
      { name: 'position', type: 'INTEGER', notnull: 1, pk: 0 },
    ]);
    expect(await tagRows(db)).toEqual(FIRST_TAGS);
  });

  it('version 4 to 5 keeps rows', async () => {
    const db = emptyDatabase();
    await db.execAsync(
      `${V2_SCHEMA}\nALTER TABLE phrases ADD COLUMN chunkId TEXT;\nPRAGMA user_version = 3;\n` +
        'CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);\nPRAGMA user_version = 4;',
    );
    await db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)', [
      'p1',
      'ひとつ',
      'one',
      'ja',
      'en',
      '2026-01-01T00:00:00.000Z',
    ]);
    await db.runAsync('INSERT INTO attempts VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
    await db.runAsync('INSERT INTO settings VALUES (?, ?)', ['answerDelayMs', '3000']);
    await migrate(db);
    expect(await version(db)).toBe(8);
    expect((await rows(db)).map((r) => r.id)).toEqual(['p1']);
    expect(await attemptRepository(db).list()).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z' },
    ]);
    expect(await db.getAllAsync('SELECT key, value FROM settings', [])).toEqual([{ key: 'answerDelayMs', value: '3000' }]);
    expect(await tagRows(db)).toEqual(FIRST_TAGS);
  });

  it('a new database can skip the default set', async () => {
    const plain = emptyDatabase();
    await prepareDatabase(plain);
    const skipped = emptyDatabase();
    await prepareDatabase(skipped, { skipDefaultSet: true });
    expect(await version(skipped)).toBe(await version(plain));
    expect(await rows(skipped)).toEqual([]);
    expect(await rows(plain)).toHaveLength(BOTH_SETS);
    const explicit = emptyDatabase();
    await prepareDatabase(explicit, { skipDefaultSet: false });
    expect(await rows(explicit)).toHaveLength(BOTH_SETS);
  });

  it('skipping does not touch an existing database', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    await prepareDatabase(db, { skipDefaultSet: true });
    expect(await rows(db)).toHaveLength(BOTH_SETS);

    const plainV1 = await version1Database(true);
    await prepareDatabase(plainV1);
    const skippedV1 = await version1Database(true);
    await prepareDatabase(skippedV1, { skipDefaultSet: true });
    expect(await version(skippedV1)).toBe(await version(plainV1));
    const key = (r: { native: string; target: string; setId: string | null }) => [r.native, r.target, r.setId].join('|');
    expect((await rows(skippedV1)).map(key).sort()).toEqual((await rows(plainV1)).map(key).sort());
    expect(await rows(skippedV1)).not.toHaveLength(1);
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
    expect(await rows(db)).toHaveLength(94);

    const repo = phraseRepository(db);
    for (const p of await repo.list()) await repo.remove(p.id);
    await prepareDatabase(db);
    expect(await rows(db)).toHaveLength(0);
  });

  it('the chunk set is added once', async () => {
    expect(await migrate(emptyDatabase())).toEqual({ created: true });
    expect(await migrate(await version1Database(false))).toEqual({ created: false });
    const v2 = emptyDatabase();
    await v2.execAsync(V2_SCHEMA);
    expect(await migrate(v2)).toEqual({ created: false });
    expect(await version(v2)).toBe(8);
    expect(await migrate(v2)).toEqual({ created: false });

    const db = emptyDatabase();
    await prepareDatabase(db);
    await prepareDatabase(db);
    expect(await rows(db)).toHaveLength(94);

    const repo = phraseRepository(db);
    const chunkRows = await db.getAllAsync<{ id: string }>("SELECT id FROM phrases WHERE setId = 'chunks-1'", []);
    expect(chunkRows).toHaveLength(64);
    for (const { id } of chunkRows) await repo.remove(id);
    await prepareDatabase(db);
    expect(await rows(db)).toHaveLength(30);
  });

  it('a database at the current version is not changed', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    const snapshot = async () => {
      const schema = await db.getAllAsync<{ name: string; sql: string | null }>(
        'SELECT name, sql FROM sqlite_master ORDER BY name',
        [],
      );
      const tables = schema.filter((s) => s.sql !== null && /^CREATE TABLE/i.test(s.sql)).map((s) => s.name);
      const data: Record<string, unknown[]> = {};
      for (const t of tables) data[t] = await db.getAllAsync(`SELECT * FROM "${t}" ORDER BY rowid`, []);
      return { schema, data };
    };
    const before = await snapshot();
    expect(before.schema.length).toBeGreaterThan(0);
    expect(await migrate(db)).toEqual({ created: false });
    expect(await snapshot()).toEqual(before);
  });

  it('adding the chunk set is all or none', async () => {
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
    await expect(addChunkSet(db, CHUNK_SET)).rejects.toThrow('boom');
    expect(inserts).toBe(3);
    expect(await rows(raw)).toEqual([]);
  });

  it('the phrases of the chunk set by pattern', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    const expected = CHUNK_SET.chunks.flatMap((c) => c.phrases.map((p) => ({ chunkId: c.id, ...p })));
    const all = await chunkPhrases(db);
    expect(all).toHaveLength(64);
    expect(all.map((e) => e.chunkId)).toEqual(expected.map((e) => e.chunkId));
    expect(all.map((e) => ({ native: e.phrase.native, target: e.phrase.target }))).toEqual(
      expected.map(({ native, target }) => ({ native, target })),
    );
    for (const e of all) {
      expect(Object.keys(e.phrase).sort()).toEqual(['createdAt', 'id', 'native', 'nativeLang', 'target', 'targetLang']);
    }
    const listedKeys = Object.keys((await phraseRepository(db).list())[0]).sort();
    expect(Object.keys(all[0].phrase).sort()).toEqual(listedKeys);

    const repo = phraseRepository(db);
    await repo.remove(all[5].phrase.id);
    const fewer = await chunkPhrases(db);
    expect(fewer).toHaveLength(63);
    expect(fewer.map((e) => e.phrase.id)).not.toContain(all[5].phrase.id);

    await repo.update(all[0].phrase.id, { native: '直した', target: 'Fixed.' });
    const corrected = await chunkPhrases(db);
    expect(corrected[0]).toEqual({ chunkId: 'about-to', phrase: { ...all[0].phrase, native: '直した', target: 'Fixed.' } });

    await db.runAsync(
      'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt, setId, chunkId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      ['x1', 'ふめい', 'Unknown.', 'ja', 'en', '2026-01-01T00:00:00.000Z', 'chunks-1', 'unknown'],
    );
    const withUnknown = await chunkPhrases(db);
    expect(withUnknown).toHaveLength(63);
    expect(withUnknown.map((e) => e.phrase.id)).not.toContain('x1');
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
    expect(after).toHaveLength(94);
    expect(after[1]).toEqual({ ...list[1], native: '直した', target: 'Fixed.' });
    expect(after.filter((_, i) => i !== 1)).toEqual(list.filter((_, i) => i !== 1));

    expect(exportText(after).split('\n').filter((l) => l !== '')).toHaveLength(94);

    await repo.remove(list[0].id);
    expect(await repo.list()).toHaveLength(93);
  });

  // Spec 045: the twelve patterns added in version 6 reach a database that has the chunk set in.
  const OLD_CHUNK_SET = { id: CHUNK_SET.id, chunks: CHUNK_SET.chunks.slice(0, 20) };
  const NEW_CHUNKS = CHUNK_SET.chunks.slice(20);
  const NEW_ENTRIES = NEW_CHUNKS.flatMap((c) => c.phrases.map((p) => ({ chunkId: c.id, native: p.native, target: p.target })));
  type Full = Row & { chunkId: string | null };
  const fullRows = (db: Database) =>
    db.getAllAsync<Full>(
      'SELECT id, native, target, nativeLang, targetLang, createdAt, setId, chunkId FROM phrases ORDER BY rowid',
      [],
    );
  const SCHEMA_V3_ONLY = `${V2_SCHEMA}\nALTER TABLE phrases ADD COLUMN chunkId TEXT;\nPRAGMA user_version = 3;`;
  const SCHEMA_V4_ONLY = `${SCHEMA_V3_ONLY}\nCREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);\nPRAGMA user_version = 4;`;
  const SCHEMA_V5_ONLY =
    `${SCHEMA_V4_ONLY}\n` +
    'CREATE TABLE set_tags (setId TEXT NOT NULL, tag TEXT NOT NULL, position INTEGER NOT NULL, PRIMARY KEY (setId, tag));\n' +
    "INSERT INTO set_tags (setId, tag, position) VALUES ('default', 'ビジネス', 0), ('default', '会議', 1);\n" +
    "INSERT INTO set_tags (setId, tag, position) VALUES ('chunks-1', 'ビジネス', 0), ('chunks-1', '日常', 1);\n" +
    'PRAGMA user_version = 5;';

  // A database at the given version (3, 4 or 5) with a phrase of the learner, an attempt, and the 20 old patterns when `chunksIn`.
  async function oldDatabase(v: 3 | 4 | 5, chunksIn: boolean): Promise<Database> {
    const db = emptyDatabase();
    await db.execAsync(v === 3 ? SCHEMA_V3_ONLY : v === 4 ? SCHEMA_V4_ONLY : SCHEMA_V5_ONLY);
    await db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)', [
      'p1',
      'ひとつ',
      'one',
      'ja',
      'en',
      '2026-01-01T00:00:00.000Z',
    ]);
    if (chunksIn) await addChunkSet(db, OLD_CHUNK_SET);
    await db.runAsync('INSERT INTO attempts VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
    if (chunksIn) {
      const [first] = await db.getAllAsync<{ id: string }>("SELECT id FROM phrases WHERE setId = 'chunks-1' ORDER BY rowid LIMIT 1", []);
      await db.runAsync('INSERT INTO attempts VALUES (?, ?, ?, ?)', ['a2', first.id, 'ng', '2026-01-04T00:00:00.000Z']);
    }
    return db;
  }

  async function expectNewPatternsAdded(v: 3 | 4 | 5) {
    const db = await oldDatabase(v, true);
    const before = await fullRows(db);
    expect(before).toHaveLength(41);
    await prepareDatabase(db);
    expect(await version(db)).toBe(8);
    const after = await fullRows(db);
    expect(after).toHaveLength(65);
    expect(after.slice(0, 41)).toEqual(before);
    const added = after.slice(41);
    expect(added.every((r) => r.setId === 'chunks-1')).toBe(true);
    expect(added.map((r) => ({ chunkId: r.chunkId, native: r.native, target: r.target })).reverse()).toEqual(NEW_ENTRIES);
    expect(new Set(added.map((r) => r.createdAt)).size).toBe(1);
    expect(await attemptRepository(db).list()).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z' },
      { id: 'a2', phraseId: before[1].id, result: 'ng', at: '2026-01-04T00:00:00.000Z' },
    ]);
    return db;
  }

  it('version 5 to 6 adds the new patterns', async () => {
    const db = await expectNewPatternsAdded(5);
    expect(await tagRows(db)).toEqual(FIRST_TAGS);
  });

  it('version 4 to 6 adds the new patterns', async () => {
    await expectNewPatternsAdded(4);
  });

  it('version 3 to 6 adds the new patterns once', async () => {
    const db = await expectNewPatternsAdded(3);
    await prepareDatabase(db);
    expect(await rows(db)).toHaveLength(65);
    expect((await chunkPhrases(db)).map((e) => e.chunkId)).toEqual(CHUNK_SET.chunks.flatMap((c) => c.phrases.map(() => c.id)));
  });

  it('version 5 to 6 with the set out adds nothing', async () => {
    const db = await oldDatabase(5, false);
    await prepareDatabase(db);
    expect(await version(db)).toBe(8);
    expect((await rows(db)).map((r) => r.id)).toEqual(['p1']);
    await prepareDatabase(db);
    expect(await rows(db)).toHaveLength(1);
    await phraseSetRepository(db).add('chunks-1');
    expect(await phraseSetRepository(db).count('chunks-1')).toBe(64);
    expect(await rows(db)).toHaveLength(65);
  });

  it('adding the new patterns is all or none', async () => {
    const raw = await oldDatabase(5, true);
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
    await expect(prepareDatabase(db)).rejects.toThrow('boom');
    expect(inserts).toBe(3);
    expect(await rows(raw)).toHaveLength(41);
    const newIds = new Set(NEW_CHUNKS.map((c) => c.id));
    expect((await fullRows(raw)).filter((r) => r.chunkId !== null && newIds.has(r.chunkId))).toEqual([]);
  });

  it('a second prepare at version 6 adds nothing', async () => {
    const db = await oldDatabase(5, true);
    await prepareDatabase(db);
    const first = await fullRows(db);
    expect(first).toHaveLength(65);
    await prepareDatabase(db);
    expect(await fullRows(db)).toEqual(first);
    expect(await version(db)).toBe(8);
  });

  it('the patterns added in version 6', () => {
    expect(CHUNKS_ADDED_IN_V6).toEqual([
      'waiting-for',
      'let-me-confirm',
      'what-do-you-mean-by',
      'check-and-get-back',
      'say-again',
      'recently-ive-been',
      'looking-forward-to',
      'feel-like',
      'takes-about',
      'first-time',
      'recommendation-for',
      'more-slowly',
    ]);
    CHUNKS_ADDED_IN_V6.forEach((id, i) => expect(CHUNK_SET.chunks[20 + i].id).toBe(id));
  });

  // Spec 047
  it('version 7 adds set_off', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    expect(await version(db)).toBe(8);
    const columns = await db.getAllAsync<{ name: string; type: string; notnull: number; pk: number }>(
      "SELECT name, type, \"notnull\", pk FROM pragma_table_info('set_off') ORDER BY cid",
      [],
    );
    expect(columns).toEqual([{ name: 'setId', type: 'TEXT', notnull: 1, pk: 1 }]);
    expect(await db.getAllAsync('SELECT * FROM set_off', [])).toEqual([]);
  });

  it('version 6 to 7 keeps rows', async () => {
    // A version 6 database as the earlier schema steps build it: no set_off, never passed through version 7.
    const db = emptyDatabase();
    await db.execAsync(
      `${SCHEMA_V4_ONLY}\n` +
        'CREATE TABLE set_tags (setId TEXT NOT NULL, tag TEXT NOT NULL, position INTEGER NOT NULL, PRIMARY KEY (setId, tag));\n' +
        "INSERT INTO set_tags (setId, tag, position) VALUES ('default', 'ビジネス', 0), ('default', '会議', 1);\n" +
        "INSERT INTO set_tags (setId, tag, position) VALUES ('chunks-1', 'ビジネス', 0), ('chunks-1', '日常', 1);\n" +
        'PRAGMA user_version = 6;',
    );
    expect(await version(db)).toBe(6);
    await db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)', [
      'p1',
      'ひとつ',
      'one',
      'ja',
      'en',
      '2026-01-01T00:00:00.000Z',
    ]);
    await addChunkSet(db, CHUNK_SET);
    await db.runAsync('INSERT INTO attempts VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
    await expect(db.getAllAsync('SELECT * FROM set_off', [])).rejects.toThrow();
    const before = await fullRows(db);
    expect(before).toHaveLength(1 + CHUNK_SET.chunks.flatMap((c) => c.phrases).length);
    await prepareDatabase(db);
    expect(await version(db)).toBe(8);
    expect(await fullRows(db)).toEqual(before);
    expect(await db.getAllAsync('SELECT * FROM set_off', [])).toEqual([]);
    expect(await attemptRepository(db).list()).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z' },
    ]);
    expect(await tagRows(db)).toEqual(FIRST_TAGS);
  });

  // Spec 049
  it('version 8 adds phrase_sets', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    expect(await version(db)).toBe(8);
    const columns = await db.getAllAsync<{ name: string; type: string; notnull: number; pk: number }>(
      "SELECT name, type, \"notnull\", pk FROM pragma_table_info('phrase_sets') ORDER BY cid",
      [],
    );
    expect(columns).toEqual([
      { name: 'id', type: 'TEXT', notnull: 1, pk: 1 },
      { name: 'name', type: 'TEXT', notnull: 1, pk: 0 },
      { name: 'createdAt', type: 'TEXT', notnull: 1, pk: 0 },
    ]);
    expect(await db.getAllAsync('SELECT * FROM phrase_sets', [])).toEqual([]);
  });

  it('version 7 to 8 keeps rows', async () => {
    const db = emptyDatabase();
    await migrate(db);
    // A version 7 database: the table of version 8 is not there yet.
    await db.execAsync('DROP TABLE phrase_sets; PRAGMA user_version = 7;');
    await db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)', [
      'p1',
      'ひとつ',
      'one',
      'ja',
      'en',
      '2026-01-01T00:00:00.000Z',
    ]);
    await addChunkSet(db, CHUNK_SET);
    await db.runAsync('INSERT INTO attempts VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    await expect(db.getAllAsync('SELECT * FROM phrase_sets', [])).rejects.toThrow();
    const before = await fullRows(db);
    await prepareDatabase(db);
    expect(await version(db)).toBe(8);
    expect(await fullRows(db)).toEqual(before);
    expect(await db.getAllAsync('SELECT * FROM phrase_sets', [])).toEqual([]);
    expect(await db.getAllAsync('SELECT * FROM set_off', [])).toEqual([{ setId: 'chunks-1' }]);
    expect(await attemptRepository(db).list()).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z' },
    ]);
    expect(await tagRows(db)).toEqual(FIRST_TAGS);
  });
});
