import { DatabaseSync } from 'node:sqlite';
import { exportText } from '../exportText';
import { CHUNK_SET } from '../phraseSets/chunkSet';
import { DEFAULT_SET } from '../phraseSets/defaultSet';
import { DAILY_SETS } from '../phraseSets/dailySets';
import { HEALTH_SET } from '../phraseSets/healthSet';
import { MORE_SETS } from '../phraseSets/moreSets';
import { attemptRepository } from './attemptRepository';
import { chunkPhrases } from './chunkSets';
import { migrate, SCHEMA_VERSION, type Database } from './database';
import { phraseRepository } from './phraseRepository';
import { phraseSetRepository } from './phraseSetRepository';
import { addChunkSet, addMoreSets, addPhraseSet, CHUNKS_ADDED_IN_V13, CHUNKS_ADDED_IN_V6, prepareDatabase } from './phraseSets';

import { CHUNK_SET_BEFORE_V13, versionElevenDatabase, versionNineDatabase, versionTwelveDatabase, wrapDatabase } from './testDatabase';

const emptyDatabase = () => wrapDatabase(new DatabaseSync(':memory:'));
// A new database gets the default set, the chunk set, the eight more sets, 体調が悪いとき and the seven sets of spec 145 (specs 032, 034, 094, 096 and 145).
const ALL_SETS =
  DEFAULT_SET.phrases.length +
  CHUNK_SET.chunks.flatMap((c) => c.phrases).length +
  MORE_SETS.flatMap((s) => s.phrases).length +
  HEALTH_SET.phrases.length +
  DAILY_SETS.flatMap((s) => s.phrases).length;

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
    expect(SCHEMA_VERSION).toBe(14);
    expect(await version(db)).toBe(14);
    const all = await rows(db);
    expect(all).toHaveLength(255);
    const listed = await phraseRepository(db).list();
    const defaultIds = new Set(listed.slice(0, 30).map((p) => p.id));
    const mine = all.filter((r) => defaultIds.has(r.id));
    expect(mine).toHaveLength(30);
    expect(mine.every((r) => r.setId === 'default' && r.nativeLang === 'ja' && r.targetLang === 'en')).toBe(true);
    expect(new Set(mine.map((r) => r.createdAt)).size).toBe(1);
    expect(new Set(all.map((r) => r.id)).size).toBe(255);
    expect(listed.slice(0, 30).map((p) => ({ native: p.native, target: p.target }))).toEqual(DEFAULT_SET.phrases);
    expect(listed[0].native).toBe('聞き取れませんでした。もう一度言ってもらえますか');
    expect(listed[29].native).toBe('難しいのは、続けることです');
  });

  it('a new database gets the chunk set and the default set', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    const columns = await db.getAllAsync<{ id: string; chunkId: string | null; setId: string | null }>(
      'SELECT id, chunkId, setId FROM phrases',
      [],
    );
    expect(columns).toHaveLength(255);
    const listed = await phraseRepository(db).list();
    expect(listed).toHaveLength(255);
    const byId = new Map(columns.map((c) => [c.id, c]));
    const first30 = listed.slice(0, 30);
    expect(first30.map((p) => ({ native: p.native, target: p.target }))).toEqual(DEFAULT_SET.phrases);
    expect(first30.every((p) => byId.get(p.id)?.chunkId === null && byId.get(p.id)?.setId === 'default')).toBe(true);

    const expected = CHUNK_SET.chunks.flatMap((c) => c.phrases.map((p) => ({ chunkId: c.id, ...p })));
    // The chunk set comes after the default set (30), the seven sets of spec 145 (70), 体調が悪いとき (10) and the eight more sets (71) in the list.
    const rest = listed.slice(181);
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
    expect(await version(db)).toBe(14);
    const all = await db.getAllAsync<Row & { chunkId: string | null }>(
      'SELECT id, native, target, nativeLang, targetLang, createdAt, setId, chunkId FROM phrases ORDER BY rowid',
      [],
    );
    expect(all).toHaveLength(227);
    expect(all.slice(0, 2)).toEqual([
      { id: 'p1', native: 'ひとつ', target: 'one', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-01-01T00:00:00.000Z', setId: 'default', chunkId: null },
      { id: 'p2', native: 'ふたつ', target: 'two', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-01-02T00:00:00.000Z', setId: null, chunkId: null },
    ]);
    expect(all.slice(2, 76).map((r) => ({ setId: r.setId, chunkIdIsNull: r.chunkId === null }))).toEqual(
      Array(74).fill({ setId: 'chunks-1', chunkIdIsNull: false }),
    );
    expect(all.filter((r) => r.setId === 'default')).toHaveLength(1);
    expect(await attemptRepository(db).list()).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z' },
    ]);

    const v1 = await version1Database(true);
    await prepareDatabase(v1);
    expect(await version(v1)).toBe(14);
    const v1Rows = await v1.getAllAsync<Row & { chunkId: string | null }>(
      'SELECT id, native, target, nativeLang, targetLang, createdAt, setId, chunkId FROM phrases ORDER BY rowid',
      [],
    );
    expect(v1Rows).toHaveLength(227);
    expect(v1Rows.slice(0, 2)).toEqual([
      { id: 'p1', native: 'ひとつ', target: 'one', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-01-01T00:00:00.000Z', setId: null, chunkId: null },
      { id: 'p2', native: 'ふたつ', target: 'two', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-01-02T00:00:00.000Z', setId: null, chunkId: null },
    ]);
    expect(v1Rows.slice(2, 76).map((r) => ({ setId: r.setId, chunkIdIsNull: r.chunkId === null }))).toEqual(
      Array(74).fill({ setId: 'chunks-1', chunkIdIsNull: false }),
    );

    const empty = await version1Database(false);
    await prepareDatabase(empty);
    expect(await version(empty)).toBe(14);
    const emptyRows = await rows(empty);
    expect(emptyRows).toHaveLength(225);
    expect(emptyRows.slice(0, 74).every((r) => r.setId === 'chunks-1')).toBe(true);
  });

  it('version 4 adds settings', async () => {
    const db = emptyDatabase();
    await migrate(db);
    expect(await version(db)).toBe(14);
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
    expect(await version(db)).toBe(14);
    // The eight more sets of version 9 come in too; the rows with no set, default or chunks-1 are the learner's.
    const own = (await rows(db)).filter((r) => r.setId === null || r.setId === 'default' || r.setId === 'chunks-1');
    expect(own.map((r) => r.id)).toEqual(['p1']);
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
    expect(await version(db)).toBe(14);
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
    expect(await version(db)).toBe(14);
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
    expect(await rows(plain)).toHaveLength(ALL_SETS);
    const explicit = emptyDatabase();
    await prepareDatabase(explicit, { skipDefaultSet: false });
    expect(await rows(explicit)).toHaveLength(ALL_SETS);
  });

  it('skipping does not touch an existing database', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    await prepareDatabase(db, { skipDefaultSet: true });
    expect(await rows(db)).toHaveLength(ALL_SETS);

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
    expect(await rows(db)).toHaveLength(255);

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
    expect(await version(v2)).toBe(14);
    expect(await migrate(v2)).toEqual({ created: false });

    const db = emptyDatabase();
    await prepareDatabase(db);
    await prepareDatabase(db);
    expect(await rows(db)).toHaveLength(255);

    const repo = phraseRepository(db);
    const chunkRows = await db.getAllAsync<{ id: string }>("SELECT id FROM phrases WHERE setId = 'chunks-1'", []);
    expect(chunkRows).toHaveLength(74);
    for (const { id } of chunkRows) await repo.remove(id);
    await prepareDatabase(db);
    expect(await rows(db)).toHaveLength(181);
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
    expect(all).toHaveLength(74);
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
    expect(fewer).toHaveLength(73);
    expect(fewer.map((e) => e.phrase.id)).not.toContain(all[5].phrase.id);

    await repo.update(all[0].phrase.id, { native: '直した', target: 'Fixed.' });
    const corrected = await chunkPhrases(db);
    expect(corrected[0]).toEqual({ chunkId: 'about-to', phrase: { ...all[0].phrase, native: '直した', target: 'Fixed.' } });

    await db.runAsync(
      'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt, setId, chunkId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      ['x1', 'ふめい', 'Unknown.', 'ja', 'en', '2026-01-01T00:00:00.000Z', 'chunks-1', 'unknown'],
    );
    const withUnknown = await chunkPhrases(db);
    expect(withUnknown).toHaveLength(73);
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
    expect(after).toHaveLength(255);
    expect(after[1]).toEqual({ ...list[1], native: '直した', target: 'Fixed.' });
    expect(after.filter((_, i) => i !== 1)).toEqual(list.filter((_, i) => i !== 1));

    expect(exportText(after).split('\n').filter((l) => l !== '')).toHaveLength(255);

    await repo.remove(list[0].id);
    expect(await repo.list()).toHaveLength(254);
  });

  // Spec 045: the twelve patterns added in version 6 reach a database that has the chunk set in.
  const OLD_CHUNK_SET = { id: CHUNK_SET.id, chunks: CHUNK_SET.chunks.slice(0, 20) };
  const NEW_CHUNKS = CHUNK_SET.chunks.slice(20, 32);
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
    expect(await version(db)).toBe(14);
    const after = await fullRows(db);
    expect(after).toHaveLength(226);
    expect(after.slice(0, 41)).toEqual(before);
    // The 71 phrases of the eight more sets come after the 24 new patterns.
    const added = after.slice(41, 65);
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
    // Only the tags of default and chunks-1; the eight more sets have theirs too.
    const tags = (await tagRows(db)) as { setId: string }[];
    expect(tags.filter((t) => t.setId === 'default' || t.setId === 'chunks-1')).toEqual(FIRST_TAGS);
  });

  it('version 4 to 6 adds the new patterns', async () => {
    await expectNewPatternsAdded(4);
  });

  it('version 3 to 6 adds the new patterns once', async () => {
    const db = await expectNewPatternsAdded(3);
    await prepareDatabase(db);
    expect(await rows(db)).toHaveLength(226);
    expect((await chunkPhrases(db)).map((e) => e.chunkId)).toEqual(CHUNK_SET.chunks.flatMap((c) => c.phrases.map(() => c.id)));
  });

  it('version 5 to 6 with the set out adds nothing', async () => {
    const db = await oldDatabase(5, false);
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    const ownIds = async () =>
      (await rows(db)).filter((r) => r.setId === null || r.setId === 'chunks-1').map((r) => r.id);
    expect(await ownIds()).toEqual(['p1']);
    await prepareDatabase(db);
    expect(await rows(db)).toHaveLength(152);
    await phraseSetRepository(db).add('chunks-1');
    expect(await phraseSetRepository(db).count('chunks-1')).toBe(74);
    expect(await rows(db)).toHaveLength(226);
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
    expect(first).toHaveLength(226);
    await prepareDatabase(db);
    expect(await fullRows(db)).toEqual(first);
    expect(await version(db)).toBe(14);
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
    expect(await version(db)).toBe(14);
    const columns = await db.getAllAsync<{ name: string; type: string; notnull: number; pk: number }>(
      "SELECT name, type, \"notnull\", pk FROM pragma_table_info('set_off') ORDER BY cid",
      [],
    );
    expect(columns).toEqual([{ name: 'setId', type: 'TEXT', notnull: 1, pk: 1 }]);
    // The eight more sets of version 9, 体調が悪いとき of version 10 and the seven of version 12 are off from the start.
    expect(await db.getAllAsync('SELECT * FROM set_off ORDER BY rowid', [])).toEqual(
      [...MORE_SETS.map((s) => s.id), HEALTH_SET.id, ...DAILY_SETS.map((s) => s.id)].map((setId) => ({ setId })),
    );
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
    await addChunkSet(db, CHUNK_SET_BEFORE_V13);
    await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
    await expect(db.getAllAsync('SELECT * FROM set_off', [])).rejects.toThrow();
    const before = await fullRows(db);
    expect(before).toHaveLength(1 + CHUNK_SET_BEFORE_V13.chunks.flatMap((c) => c.phrases).length);
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    // The rows before stay first; the 151 phrases of the sixteen more sets come after them, then the 10 of the patterns of spec 157.
    const after = await fullRows(db);
    expect(after).toHaveLength(before.length + 151 + 10);
    expect(after.slice(0, before.length)).toEqual(before);
    // Only default and chunks-1 are compared; the sixteen more sets have their own OFF rows and tags.
    const old = ['default', 'chunks-1'];
    const offRows = (await db.getAllAsync('SELECT * FROM set_off', [])) as { setId: string }[];
    expect(offRows.filter((r) => old.includes(r.setId))).toEqual([]);
    expect(await attemptRepository(db).list()).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z' },
    ]);
    expect(((await tagRows(db)) as { setId: string }[]).filter((t) => old.includes(t.setId))).toEqual(FIRST_TAGS);
  });

  // Spec 049
  it('version 8 adds phrase_sets', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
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
    await addChunkSet(db, CHUNK_SET_BEFORE_V13);
    await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    await expect(db.getAllAsync('SELECT * FROM phrase_sets', [])).rejects.toThrow();
    const before = await fullRows(db);
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    // The rows before stay first; the 151 phrases of the sixteen more sets come after them, then the 10 of the patterns of spec 157.
    const after = await fullRows(db);
    expect(after).toHaveLength(before.length + 151 + 10);
    expect(after.slice(0, before.length)).toEqual(before);
    expect(await db.getAllAsync('SELECT * FROM phrase_sets', [])).toEqual([]);
    // Only default and chunks-1 are compared; the sixteen more sets have their own OFF rows and tags.
    const old = ['default', 'chunks-1'];
    const offRows = (await db.getAllAsync('SELECT * FROM set_off', [])) as { setId: string }[];
    expect(offRows.filter((r) => old.includes(r.setId))).toEqual([{ setId: 'chunks-1' }]);
    expect(await attemptRepository(db).list()).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z' },
    ]);
    expect(((await tagRows(db)) as { setId: string }[]).filter((t) => old.includes(t.setId))).toEqual(FIRST_TAGS);
  });
});

describe('the sets of spec 094', () => {
  const tagRows = (db: Database) =>
    db.getAllAsync<{ setId: string; tag: string; position: number }>('SELECT setId, tag, position FROM set_tags ORDER BY setId, position', []);
  const fullRows = (db: Database) =>
    db.getAllAsync<Row & { chunkId: string | null }>(
      'SELECT id, native, target, nativeLang, targetLang, createdAt, setId, chunkId FROM phrases ORDER BY rowid',
      [],
    );
  const MORE_IDS = MORE_SETS.map((s) => s.id);
  // The eight sets of this spec and the sets that versions 10 and 12 add after them; all are off on a new database.
  const APP_IDS = [...MORE_IDS, HEALTH_SET.id, ...DAILY_SETS.map((s) => s.id)];
  const offRows = async (db: Database) =>
    (await db.getAllAsync<{ setId: string }>('SELECT setId FROM set_off ORDER BY rowid', [])).map((r) => r.setId);
  const tagsOf = async (db: Database, setId: string) =>
    (await db.getAllAsync<{ tag: string }>('SELECT tag FROM set_tags WHERE setId = ? ORDER BY position', [setId])).map((r) => r.tag);
  const phrasesOf = async (db: Database, setId: string) =>
    db.getAllAsync<{ native: string; target: string; chunkId: string | null; nativeLang: string; targetLang: string }>(
      'SELECT native, target, chunkId, nativeLang, targetLang FROM phrases WHERE setId = ? ORDER BY createdAt DESC, rowid DESC',
      [setId],
    );

  async function expectMoreSetsIn(db: Database) {
    for (const set of MORE_SETS) {
      const found = await phrasesOf(db, set.id);
      expect(found.map((p) => ({ native: p.native, target: p.target }))).toEqual(set.phrases);
      expect(found.every((p) => p.chunkId === null && p.nativeLang === 'ja' && p.targetLang === 'en')).toBe(true);
      expect(await tagsOf(db, set.id)).toEqual(set.tags);
    }
    const created = await db.getAllAsync<{ createdAt: string }>(
      `SELECT DISTINCT createdAt FROM phrases WHERE setId IN (${MORE_IDS.map(() => '?').join(',')})`,
      MORE_IDS,
    );
    expect(created).toHaveLength(1);
    const off = await offRows(db);
    expect(off.filter((id) => MORE_IDS.includes(id))).toEqual(MORE_IDS);
  }

  it('a new database gets the eight sets, off, with their tags', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    await expectMoreSetsIn(db);
    expect(await offRows(db)).toEqual(APP_IDS);
    expect(await tagsOf(db, 'default')).toEqual(['ビジネス', '会議']);
    expect(await tagsOf(db, 'chunks-1')).toEqual(['ビジネス', '日常']);
    expect(await rows(db)).toHaveLength(255);
    const listed = await phraseRepository(db).list();
    // The default set is listed first.
    expect(listed.slice(0, 30).map((p) => ({ native: p.native, target: p.target }))).toEqual(DEFAULT_SET.phrases);
    expect(MORE_SETS.flatMap((s) => s.phrases)).toHaveLength(71);
  });

  it('version 8 to 9 adds the eight sets, off, and keeps every row', async () => {
    const db = emptyDatabase();
    await migrate(db);
    await db.execAsync('PRAGMA user_version = 8');
    await addChunkSet(db, CHUNK_SET_BEFORE_V13);
    await addPhraseSet(db, DEFAULT_SET);
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    await db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)', [
      'p1',
      'ひとつ',
      'one',
      'ja',
      'en',
      '2026-01-01T00:00:00.000Z',
    ]);
    await db.runAsync('INSERT INTO phrase_sets (id, name, createdAt) VALUES (?, ?, ?)', ['s1', 'マイセット', '2026-01-01T00:00:00.000Z']);
    await db.runAsync('INSERT INTO set_tags (setId, tag, position) VALUES (?, ?, ?)', ['s1', '旅行', 0]);
    await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
    const before = await fullRows(db);
    const tagsBefore = await tagRows(db);
    expect(await version(db)).toBe(8);

    await prepareDatabase(db);
    // The same step goes on to version 12: 体調が悪いとき and then the seven sets of spec 145 come after the eight.
    expect(await version(db)).toBe(14);
    const after = await fullRows(db);
    // Then the 10 phrases of the patterns of spec 157 (version 13), as the chunk set is in, though off.
    expect(after).toHaveLength(before.length + 71 + 10 + 70 + 10);
    expect(after.slice(0, before.length)).toEqual(before);
    expect(after.slice(before.length, -10).every((r) => APP_IDS.includes(r.setId ?? ''))).toBe(true);
    expect(after.slice(-10).every((r) => r.setId === 'chunks-1')).toBe(true);
    await expectMoreSetsIn(db);
    expect(await offRows(db)).toEqual(['chunks-1', ...APP_IDS]);
    expect((await tagRows(db)).filter((t) => !APP_IDS.includes(t.setId))).toEqual(tagsBefore);
    expect(await db.getAllAsync('SELECT id, name FROM phrase_sets', [])).toEqual([{ id: 's1', name: 'マイセット' }]);
    expect(await attemptRepository(db).list()).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z' },
    ]);
  });

  it('a second prepare at version 9 adds nothing, and a set taken out stays out', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    const first = await fullRows(db);
    const firstOff = await offRows(db);
    const firstTags = await tagRows(db);
    await prepareDatabase(db);
    expect(await fullRows(db)).toEqual(first);
    expect(await offRows(db)).toEqual(firstOff);
    expect(await tagRows(db)).toEqual(firstTags);

    await phraseSetRepository(db).remove('family');
    await prepareDatabase(db);
    expect(await phraseSetRepository(db).count('family')).toBe(0);
    expect(await rows(db)).toHaveLength(255 - 9);
  });

  it('adding the eight sets is all or none', async () => {
    const raw = emptyDatabase();
    await migrate(raw);
    let offInserts = 0;
    const db: Database = {
      ...raw,
      async runAsync(sql, params) {
        if (/INSERT INTO set_off/i.test(sql)) {
          offInserts += 1;
          if (offInserts === 3) throw new Error('boom');
        }
        return raw.runAsync(sql, params);
      },
    };
    await expect(addMoreSets(db, MORE_SETS)).rejects.toThrow('boom');
    expect(offInserts).toBe(3);
    expect(await rows(raw)).toEqual([]);
    expect(await offRows(raw)).toEqual([]);
    // Only the tags of version 5 for default and chunks-1 are there.
    expect((await tagRows(raw)).map((t) => t.setId)).toEqual(['chunks-1', 'chunks-1', 'default', 'default']);
  });

  it('a new database that skips the default set gets none of them', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db, { skipDefaultSet: true });
    expect(await version(db)).toBe(14);
    expect(await rows(db)).toEqual([]);
    expect(await offRows(db)).toEqual([]);
    expect((await tagRows(db)).filter((t) => MORE_IDS.includes(t.setId))).toEqual([]);
  });
});

describe('the sets of spec 096', () => {
  const tagRows = (db: Database) =>
    db.getAllAsync<{ setId: string; tag: string; position: number }>('SELECT setId, tag, position FROM set_tags ORDER BY setId, position', []);
  const fullRows = (db: Database) =>
    db.getAllAsync<Row & { chunkId: string | null }>(
      'SELECT id, native, target, nativeLang, targetLang, createdAt, setId, chunkId FROM phrases ORDER BY rowid',
      [],
    );
  const offRows = async (db: Database) =>
    (await db.getAllAsync<{ setId: string }>('SELECT setId FROM set_off ORDER BY rowid', [])).map((r) => r.setId);
  const healthRows = (db: Database) =>
    db.getAllAsync<{ native: string; target: string; chunkId: string | null; nativeLang: string; targetLang: string }>(
      'SELECT native, target, chunkId, nativeLang, targetLang FROM phrases WHERE setId = ? ORDER BY createdAt DESC, rowid DESC',
      [HEALTH_SET.id],
    );
  const healthTags = async (db: Database) =>
    (await db.getAllAsync<{ tag: string }>('SELECT tag FROM set_tags WHERE setId = ? ORDER BY position', [HEALTH_SET.id])).map((r) => r.tag);
  const MORE_IDS = MORE_SETS.map((s) => s.id);
  const DAILY_IDS = DAILY_SETS.map((s) => s.id);

  async function expectHealthSetIn(db: Database) {
    const found = await healthRows(db);
    expect(found.map((p) => ({ native: p.native, target: p.target }))).toEqual(HEALTH_SET.phrases);
    expect(found.every((p) => p.chunkId === null && p.nativeLang === 'ja' && p.targetLang === 'en')).toBe(true);
    expect(await healthTags(db)).toEqual(['日常']);
  }

  it('a new database gets 体調が悪いとき, off, with its tag', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    await expectHealthSetIn(db);
    expect(await offRows(db)).toEqual([...MORE_IDS, 'feeling-unwell', ...DAILY_IDS]);
    expect(await rows(db)).toHaveLength(255);
    const listed = await phraseRepository(db).list();
    expect(listed.slice(0, 30).map((p) => ({ native: p.native, target: p.target }))).toEqual(DEFAULT_SET.phrases);
  });

  it('version 9 to 10 adds 体調が悪いとき, off, and keeps every row', async () => {
    // A device at version 9: the set, its tag and its OFF row are not there yet; a phrase and a set of one's own, an attempt.
    const db = await versionNineDatabase();
    await db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)', [
      'p1',
      'ひとつ',
      'one',
      'ja',
      'en',
      '2026-01-01T00:00:00.000Z',
    ]);
    await db.runAsync('INSERT INTO phrase_sets (id, name, createdAt) VALUES (?, ?, ?)', ['s1', 'マイセット', '2026-01-01T00:00:00.000Z']);
    await db.runAsync('INSERT INTO set_tags (setId, tag, position) VALUES (?, ?, ?)', ['s1', '旅行', 0]);
    await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
    expect(await version(db)).toBe(9);
    const before = await fullRows(db);
    const tagsBefore = await tagRows(db);
    const offBefore = await offRows(db);
    expect(offBefore).toEqual(MORE_IDS);
    expect(before).toHaveLength(165 + 1);

    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    const after = await fullRows(db);
    // The same step goes on to version 13: the 70 phrases of spec 145 and the 10 of spec 157 come after the 10 of this set.
    expect(after).toHaveLength(before.length + 10 + 70 + 10);
    expect(after.slice(0, before.length)).toEqual(before);
    expect(after.slice(before.length, before.length + 10).every((r) => r.setId === 'feeling-unwell')).toBe(true);
    await expectHealthSetIn(db);
    expect(await offRows(db)).toEqual([...offBefore, 'feeling-unwell', ...DAILY_IDS]);
    expect((await tagRows(db)).filter((t) => t.setId !== 'feeling-unwell' && !DAILY_IDS.includes(t.setId))).toEqual(tagsBefore);
    expect(await db.getAllAsync('SELECT id, name FROM phrase_sets', [])).toEqual([{ id: 's1', name: 'マイセット' }]);
    expect(await attemptRepository(db).list()).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z' },
    ]);
  });

  it('a second prepare at version 10 adds nothing, and the set taken out stays out', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    const first = await fullRows(db);
    const firstOff = await offRows(db);
    const firstTags = await tagRows(db);
    await prepareDatabase(db);
    expect(await fullRows(db)).toEqual(first);
    expect(await offRows(db)).toEqual(firstOff);
    expect(await tagRows(db)).toEqual(firstTags);

    await phraseSetRepository(db).remove('feeling-unwell');
    await prepareDatabase(db);
    expect(await phraseSetRepository(db).count('feeling-unwell')).toBe(0);
    expect(await rows(db)).toHaveLength(255 - 10);
  });

  it('adding 体調が悪いとき is all or none', async () => {
    const raw = emptyDatabase();
    await migrate(raw);
    let inserts = 0;
    const db: Database = {
      ...raw,
      async runAsync(sql, params) {
        if (/INSERT INTO set_off/i.test(sql)) {
          inserts += 1;
          throw new Error('boom');
        }
        return raw.runAsync(sql, params);
      },
    };
    await expect(addMoreSets(db, [HEALTH_SET])).rejects.toThrow('boom');
    expect(inserts).toBe(1);
    expect(await rows(raw)).toEqual([]);
    expect(await offRows(raw)).toEqual([]);
    expect((await tagRows(raw)).filter((t) => t.setId === 'feeling-unwell')).toEqual([]);
  });

  it('a new database that skips the default set does not get it', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db, { skipDefaultSet: true });
    expect(await version(db)).toBe(14);
    expect(await rows(db)).toEqual([]);
    expect(await offRows(db)).toEqual([]);
    expect((await tagRows(db)).filter((t) => t.setId === 'feeling-unwell')).toEqual([]);
  });
});

describe('the time of a card (R-31)', () => {
  const { versionTenDatabase } = require('./testDatabase') as typeof import('./testDatabase');
  const columnsOf = async (db: Database) =>
    (await db.getAllAsync<{ name: string; type: string; notnull: number }>('PRAGMA table_info(attempts)', [])).map((c) => ({
      name: c.name,
      type: c.type,
      notnull: c.notnull,
    }));

  it('a new database has the column durationMs on attempts, which may be NULL', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    expect(await columnsOf(db)).toEqual([
      { name: 'id', type: 'TEXT', notnull: 1 },
      { name: 'phraseId', type: 'TEXT', notnull: 1 },
      { name: 'result', type: 'TEXT', notnull: 1 },
      { name: 'at', type: 'TEXT', notnull: 1 },
      { name: 'durationMs', type: 'INTEGER', notnull: 0 },
    ]);
  });

  it('version 10 to 11 adds durationMs, and every attempt saved before keeps its row with no time', async () => {
    const db = await versionTenDatabase();
    expect(await version(db)).toBe(10);
    expect((await columnsOf(db)).map((c) => c.name)).toEqual(['id', 'phraseId', 'result', 'at']);
    await db.runAsync('INSERT INTO attempts VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
    await db.runAsync('INSERT INTO attempts VALUES (?, ?, ?, ?)', ['a2', 'p1', 'ng', '2026-01-04T00:00:00.000Z']);
    const phrasesBefore = await rows(db);
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    expect(await db.getAllAsync('SELECT id, phraseId, result, at, durationMs FROM attempts ORDER BY id', [])).toEqual([
      { id: 'a1', phraseId: 'p1', result: 'ok', at: '2026-01-03T00:00:00.000Z', durationMs: null },
      { id: 'a2', phraseId: 'p1', result: 'ng', at: '2026-01-04T00:00:00.000Z', durationMs: null },
    ]);
    // Version 11 adds no phrase; the only phrases added are those of version 12 (spec 145).
    const daily = DAILY_SETS.map((s) => s.id);
    expect((await rows(db)).filter((r) => !daily.includes(r.setId ?? ''))).toEqual(phrasesBefore);
    const listed = await attemptRepository(db).list();
    expect(listed.map((a) => a.durationMs)).toEqual([undefined, undefined]);
  });

  it('version 11 can run again on a database that already has the column', async () => {
    const db = emptyDatabase();
    await migrate(db);
    await attemptRepository(db).add('p1', 'ok', 1234);
    await db.execAsync('PRAGMA user_version = 10');
    await migrate(db);
    expect(await version(db)).toBe(14);
    expect(await db.getAllAsync('SELECT durationMs FROM attempts', [])).toEqual([{ durationMs: 1234 }]);
  });
});

describe('the sets of spec 145', () => {
  const tagRows = (db: Database) =>
    db.getAllAsync<{ setId: string; tag: string; position: number }>('SELECT setId, tag, position FROM set_tags ORDER BY setId, position', []);
  const fullRows = (db: Database) =>
    db.getAllAsync<Row & { chunkId: string | null }>(
      'SELECT id, native, target, nativeLang, targetLang, createdAt, setId, chunkId FROM phrases ORDER BY rowid',
      [],
    );
  const offRows = async (db: Database) =>
    (await db.getAllAsync<{ setId: string }>('SELECT setId FROM set_off ORDER BY rowid', [])).map((r) => r.setId);
  const DAILY_IDS = DAILY_SETS.map((s) => s.id);
  const EARLIER_IDS = [...MORE_SETS.map((s) => s.id), HEALTH_SET.id];

  async function expectDailySetsIn(db: Database) {
    for (const set of DAILY_SETS) {
      const found = await db.getAllAsync<{ native: string; target: string; chunkId: string | null; nativeLang: string; targetLang: string }>(
        'SELECT native, target, chunkId, nativeLang, targetLang FROM phrases WHERE setId = ? ORDER BY createdAt DESC, rowid DESC',
        [set.id],
      );
      expect(found.map((p) => ({ native: p.native, target: p.target }))).toEqual(set.phrases);
      expect(found.every((p) => p.chunkId === null && p.nativeLang === 'ja' && p.targetLang === 'en')).toBe(true);
      const tags = await db.getAllAsync<{ tag: string }>('SELECT tag FROM set_tags WHERE setId = ? ORDER BY position', [set.id]);
      expect(tags.map((t) => t.tag)).toEqual(set.tags);
    }
  }

  it('a new database gets the seven sets, off, with their tags (spec 145)', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    await expectDailySetsIn(db);
    expect(await offRows(db)).toEqual([...EARLIER_IDS, ...DAILY_IDS]);
    expect(await rows(db)).toHaveLength(255);
    const listed = await phraseRepository(db).list();
    expect(listed.slice(0, 30).map((p) => ({ native: p.native, target: p.target }))).toEqual(DEFAULT_SET.phrases);
  });

  it('version 11 to 12 adds the seven sets, off, and keeps every row (spec 145)', async () => {
    const db = await versionElevenDatabase();
    await db.runAsync('INSERT INTO phrase_sets (id, name, createdAt) VALUES (?, ?, ?)', ['s1', '趣味を話す', '2026-01-01T00:00:00.000Z']);
    await db.runAsync('INSERT INTO set_tags (setId, tag, position) VALUES (?, ?, ?)', ['s1', '旅行', 0]);
    await attemptRepository(db).add('p1', 'ok', 1234);
    expect(await version(db)).toBe(11);
    const before = await fullRows(db);
    const tagsBefore = await tagRows(db);
    const offBefore = await offRows(db);
    const attemptsBefore = await attemptRepository(db).list();
    expect(before).toHaveLength(175);
    expect(offBefore).toEqual(EARLIER_IDS);

    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    const after = await fullRows(db);
    // The same step goes on to version 13: the 10 phrases of the patterns of spec 157 come after the 70.
    expect(after).toHaveLength(before.length + 70 + 10);
    expect(after.slice(0, before.length)).toEqual(before);
    expect(after.slice(before.length, -10).every((r) => DAILY_IDS.includes(r.setId ?? ''))).toBe(true);
    await expectDailySetsIn(db);
    expect(await offRows(db)).toEqual([...offBefore, ...DAILY_IDS]);
    expect((await tagRows(db)).filter((t) => !DAILY_IDS.includes(t.setId))).toEqual(tagsBefore);
    expect(await db.getAllAsync('SELECT id, name FROM phrase_sets', [])).toEqual([{ id: 's1', name: '趣味を話す' }]);
    expect(await attemptRepository(db).list()).toEqual(attemptsBefore);
  });

  it('a second prepare at version 12 adds nothing, and a set taken out stays out (spec 145)', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    await phraseSetRepository(db).remove('hobbies');
    const first = await fullRows(db);
    const firstOff = await offRows(db);
    const firstTags = await tagRows(db);
    await prepareDatabase(db);
    expect(await fullRows(db)).toEqual(first);
    expect(await offRows(db)).toEqual(firstOff);
    expect(await tagRows(db)).toEqual(firstTags);
    expect(await phraseSetRepository(db).count('hobbies')).toBe(0);
  });

  it('adding the seven sets is all or none (spec 145)', async () => {
    const raw = emptyDatabase();
    await migrate(raw);
    let offInserts = 0;
    const db: Database = {
      ...raw,
      async runAsync(sql, params) {
        if (/INSERT INTO set_off/i.test(sql)) {
          offInserts += 1;
          if (offInserts === 7) throw new Error('boom');
        }
        return raw.runAsync(sql, params);
      },
    };
    await expect(addMoreSets(db, DAILY_SETS)).rejects.toThrow('boom');
    expect(offInserts).toBe(7);
    expect(await rows(raw)).toEqual([]);
    expect(await offRows(raw)).toEqual([]);
    expect((await tagRows(raw)).filter((t) => DAILY_IDS.includes(t.setId))).toEqual([]);
  });

  it('a new database that skips the default set gets none of the seven (spec 145)', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db, { skipDefaultSet: true });
    expect(await version(db)).toBe(14);
    expect(await rows(db)).toEqual([]);
    expect(await offRows(db)).toEqual([]);
    expect((await tagRows(db)).filter((t) => DAILY_IDS.includes(t.setId))).toEqual([]);
  });
});

describe('the patterns of spec 157', () => {
  type Full = Row & { chunkId: string | null };
  const fullRows = (db: Database) =>
    db.getAllAsync<Full>('SELECT id, native, target, nativeLang, targetLang, createdAt, setId, chunkId FROM phrases ORDER BY rowid', []);
  const ASKED = CHUNK_SET.chunks.filter((c) => CHUNKS_ADDED_IN_V13.includes(c.id));
  // As addChunkSet inserts them: last-first, so the first phrase of the first pattern is the last row.
  const ASKED_ROWS = ASKED.flatMap((c) => c.phrases.map((p) => ({ chunkId: c.id, native: p.native, target: p.target }))).reverse();
  const chunkIdsOf = async (db: Database) => (await chunkPhrases(db)).map((e) => e.chunkId);
  const ALL_CHUNK_IDS = CHUNK_SET.chunks.flatMap((c) => c.phrases.map(() => c.id));

  it('CHUNKS_ADDED_IN_V13 is the five ids of spec 157, at places 32 to 36 of the chunk set (spec 157)', () => {
    expect(CHUNKS_ADDED_IN_V13).toEqual(['what-do-you-think-about', 'why-dont-we', 'when-can-you', 'where-is', 'how-was']);
    CHUNKS_ADDED_IN_V13.forEach((id, i) => expect(CHUNK_SET.chunks[32 + i].id).toBe(id));
    expect(CHUNK_SET.chunks).toHaveLength(37);
  });

  it('a new database gets the 37 patterns once, the five of spec 157 last (spec 157)', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    expect(await chunkIdsOf(db)).toEqual(ALL_CHUNK_IDS);
    expect(await phraseSetRepository(db).count('chunks-1')).toBe(74);
    expect((await chunkPhrases(db)).slice(64).map((e) => e.phrase.target)).toEqual(ASKED.flatMap((c) => c.phrases.map((p) => p.target)));
  });

  it('version 12 to 13 adds the five patterns to a device with the chunk set in, on or off, and keeps every row (spec 157)', async () => {
    for (const off of [false, true]) {
      const db = await versionTwelveDatabase();
      if (off) await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
      await attemptRepository(db).add((await chunkPhrases(db))[0].phrase.id, 'ok', 1234);
      expect(await version(db)).toBe(12);
      const before = await fullRows(db);
      const attemptsBefore = await attemptRepository(db).list();
      const offBefore = await db.getAllAsync('SELECT setId FROM set_off ORDER BY setId', []);
      expect(before).toHaveLength(245);
      expect(before.some((r) => r.chunkId !== null && CHUNKS_ADDED_IN_V13.includes(r.chunkId))).toBe(false);

      await prepareDatabase(db);
      expect(await version(db)).toBe(14);
      const after = await fullRows(db);
      expect(after).toHaveLength(before.length + 10);
      expect(after.slice(0, before.length)).toEqual(before);
      const added = after.slice(before.length);
      expect(added.map((r) => ({ chunkId: r.chunkId, native: r.native, target: r.target }))).toEqual(ASKED_ROWS);
      expect(added.every((r) => r.setId === 'chunks-1' && r.nativeLang === 'ja' && r.targetLang === 'en')).toBe(true);
      expect(new Set(added.map((r) => r.createdAt)).size).toBe(1);
      expect(await chunkIdsOf(db)).toEqual(ALL_CHUNK_IDS);
      expect(await attemptRepository(db).list()).toEqual(attemptsBefore);
      expect(await db.getAllAsync('SELECT setId FROM set_off ORDER BY setId', [])).toEqual(offBefore);
    }
  });

  it('version 3 to 13 adds the patterns of versions 6 and 13, each once (spec 157)', async () => {
    const db = emptyDatabase();
    await db.execAsync(`${V2_SCHEMA}\nALTER TABLE phrases ADD COLUMN chunkId TEXT;\nPRAGMA user_version = 3;`);
    await addChunkSet(db, { id: CHUNK_SET.id, chunks: CHUNK_SET.chunks.slice(0, 20) });
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    expect(await chunkIdsOf(db)).toEqual(ALL_CHUNK_IDS);
    await prepareDatabase(db);
    expect(await chunkIdsOf(db)).toEqual(ALL_CHUNK_IDS);
  });

  it('version 12 to 13 with the chunk set out adds nothing; putting it back adds the 37 (spec 157)', async () => {
    const db = await versionTwelveDatabase();
    await db.runAsync('DELETE FROM phrases WHERE setId = ?', ['chunks-1']);
    const before = await fullRows(db);
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    expect(await fullRows(db)).toEqual(before);
    await phraseSetRepository(db).add('chunks-1');
    expect(await chunkIdsOf(db)).toEqual(ALL_CHUNK_IDS);
  });

  it('adding the five patterns is all or none, and a second prepare at version 13 adds nothing (spec 157)', async () => {
    const raw = await versionTwelveDatabase();
    const before = await fullRows(raw);
    let inserts = 0;
    const db: Database = {
      ...raw,
      async runAsync(sql, params) {
        if (/INSERT INTO phrases/i.test(sql)) {
          inserts += 1;
          if (inserts === 4) throw new Error('boom');
        }
        return raw.runAsync(sql, params);
      },
    };
    await expect(prepareDatabase(db)).rejects.toThrow('boom');
    expect(inserts).toBe(4);
    expect(await fullRows(raw)).toEqual(before);

    const fresh = await versionTwelveDatabase();
    await prepareDatabase(fresh);
    const first = await fullRows(fresh);
    await prepareDatabase(fresh);
    expect(await fullRows(fresh)).toEqual(first);
    expect(await version(fresh)).toBe(14);
  });
});

describe('the steps practised (spec 177)', () => {
  const fullRows = (db: Database) => db.getAllAsync('SELECT * FROM phrases ORDER BY rowid', []);
  it('a new database has the table step_progress, empty, keyed by scene and step (spec 177)', async () => {
    const db = emptyDatabase();
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    const columns = await db.getAllAsync<{ name: string; type: string; notnull: number; pk: number }>(
      'SELECT name, type, "notnull", pk FROM pragma_table_info(?)',
      ['step_progress'],
    );
    expect(columns).toEqual([
      { name: 'sceneId', type: 'TEXT', notnull: 1, pk: 1 },
      { name: 'stepId', type: 'TEXT', notnull: 1, pk: 2 },
      { name: 'count', type: 'INTEGER', notnull: 1, pk: 0 },
      { name: 'lastAt', type: 'TEXT', notnull: 1, pk: 0 },
    ]);
    expect(await db.getAllAsync('SELECT * FROM step_progress', [])).toEqual([]);
  });

  it('version 13 to 14 adds step_progress and keeps every row (spec 177)', async () => {
    const db = await versionTwelveDatabase();
    await prepareDatabase(db);
    // A version 13 database: the table of version 14 is not there yet.
    await db.execAsync('DROP TABLE step_progress; PRAGMA user_version = 13;');
    await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', ['a1', 'p1', 'ok', '2026-01-03T00:00:00.000Z']);
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['answerDelayMs', '5000']);
    const before = await fullRows(db);
    const attempts = await db.getAllAsync('SELECT * FROM attempts', []);
    await expect(db.getAllAsync('SELECT * FROM step_progress', [])).rejects.toThrow();
    await prepareDatabase(db);
    expect(await version(db)).toBe(14);
    expect(await fullRows(db)).toEqual(before);
    expect(await db.getAllAsync('SELECT * FROM attempts', [])).toEqual(attempts);
    expect(await db.getAllAsync('SELECT key, value FROM settings', [])).toEqual([{ key: 'answerDelayMs', value: '5000' }]);
    expect(await db.getAllAsync('SELECT * FROM step_progress', [])).toEqual([]);
  });
});
