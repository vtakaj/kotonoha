import { CHUNK_SET } from '../phraseSets/chunkSet';
import { DEFAULT_SET } from '../phraseSets/defaultSet';
import { attemptRepository } from './attemptRepository';
import type { Database } from './database';
import { phraseRepository } from './phraseRepository';
import { phraseSetRepository } from './phraseSetRepository';
import { addChunkSet, addPhraseSet } from './phraseSets';
import { createTestDatabase } from './testDatabase';

const CHUNK_PHRASES = CHUNK_SET.chunks.reduce((n, c) => n + c.phrases.length, 0);

// A database as a first launch makes it: both sets in.
async function newDatabase() {
  const db = await createTestDatabase();
  // createTestDatabase has migrated already, so prepareDatabase would add nothing; put the sets in as it does.
  await addChunkSet(db, CHUNK_SET);
  await addPhraseSet(db, DEFAULT_SET);
  return db;
}

const countBySet = async (db: Database, setId: string) =>
  (await db.getAllAsync<{ n: number }>('SELECT COUNT(*) AS n FROM phrases WHERE setId = ?', [setId]))[0].n;
const countAll = async (db: Database, table: 'phrases' | 'attempts') =>
  (await db.getAllAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`, []))[0].n;

test('list gives on', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  expect(CHUNK_PHRASES).toBe(64);
  expect(await sets.list()).toEqual([
    { id: 'default', name: '会議のひとこと', size: '30フレーズ', on: true, tags: ['ビジネス', '会議'] },
    { id: 'chunks-1', name: '型で言う', size: '32の型・64フレーズ', on: true, tags: ['ビジネス', '日常'] },
  ]);
  // A set with no phrase is left out.
  await sets.remove('default');
  expect(await sets.list()).toEqual([
    { id: 'chunks-1', name: '型で言う', size: '32の型・64フレーズ', on: true, tags: ['ビジネス', '日常'] },
  ]);
});

test('list gives the tags', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  const tags = async () => Object.fromEntries((await sets.list()).map((s) => [s.id, s.tags]));
  expect(await tags()).toEqual({ default: ['ビジネス', '会議'], 'chunks-1': ['ビジネス', '日常'] });
  await sets.remove('default');
  expect(await tags()).toEqual({ 'chunks-1': ['ビジネス', '日常'] });
});

test('setOn turns a set off and on', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  const on = async () => Object.fromEntries((await sets.list()).map((s) => [s.id, s.on]));
  const offRows = () => db.getAllAsync<{ setId: string }>('SELECT setId FROM set_off', []);
  await sets.setOn('chunks-1', false);
  expect(await on()).toEqual({ default: true, 'chunks-1': false });
  expect(await offRows()).toEqual([{ setId: 'chunks-1' }]);
  // A second time changes nothing.
  await sets.setOn('chunks-1', false);
  expect(await offRows()).toEqual([{ setId: 'chunks-1' }]);
  // Its phrases are kept.
  expect(await sets.count('chunks-1')).toBe(CHUNK_PHRASES);
  await sets.setOn('chunks-1', true);
  expect(await on()).toEqual({ default: true, 'chunks-1': true });
  expect(await offRows()).toEqual([]);
});

test('setOn rejects an unknown id', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  await expect(sets.setOn('nope', false)).rejects.toThrow();
  await expect(sets.setOn('nope', true)).rejects.toThrow();
  expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([]);
});

test('offPhraseIds', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  const own = await phraseRepository(db).add({ native: 'おはよう', target: 'Good morning' });
  expect(await sets.offPhraseIds()).toEqual([]);
  await sets.setOn('chunks-1', false);
  const chunkIds = (await db.getAllAsync<{ id: string }>('SELECT id FROM phrases WHERE setId = ?', ['chunks-1'])).map((r) => r.id);
  const off = await sets.offPhraseIds();
  expect(off).toHaveLength(await sets.count('chunks-1'));
  expect([...off].sort()).toEqual([...chunkIds].sort());
  expect(off).not.toContain(own.id);
  await sets.setOn('chunks-1', true);
  expect(await sets.offPhraseIds()).toEqual([]);
});

test('mine', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  expect(await sets.mine()).toEqual({ count: 0, on: true });
  await phraseRepository(db).add({ native: 'おはよう', target: 'Good morning' });
  await phraseRepository(db).add({ native: 'ありがとう', target: 'Thank you' });
  expect(await sets.mine()).toEqual({ count: 2, on: true });
});

test('mine off and on', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  const own = await phraseRepository(db).add({ native: 'おはよう', target: 'Good morning' });
  await sets.setOn('mine', false);
  expect(await sets.mine()).toEqual({ count: 1, on: false });
  expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([{ setId: 'mine' }]);
  // Only the phrases with no setId; no phrase of a set that is on.
  expect(await sets.offPhraseIds()).toEqual([own.id]);
  // It is not one of the sets that list() gives.
  expect((await sets.list()).map((s) => s.id)).toEqual(['default', 'chunks-1']);
  await sets.setOn('chunks-1', false);
  expect(await sets.offPhraseIds()).toHaveLength(1 + CHUNK_PHRASES);
  await sets.setOn('chunks-1', true);
  await sets.setOn('mine', true);
  expect(await sets.mine()).toEqual({ count: 1, on: true });
  expect(await sets.offPhraseIds()).toEqual([]);
  expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([]);
});

test('phraseIds', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  const phrases = phraseRepository(db);
  await phrases.add({ native: 'おはよう', target: 'Good morning' });
  await phrases.addMany([
    { native: 'one', target: 'one' },
    { native: 'two', target: 'two' },
  ]);
  const order = (await phrases.list()).map((p) => p.id);
  const bySet = async (setId: string | null) =>
    (await db.getAllAsync<{ id: string }>(`SELECT id FROM phrases WHERE setId ${setId === null ? 'IS NULL' : '= ?'}`, setId === null ? [] : [setId])).map((r) => r.id);
  for (const [id, setId] of [['default', 'default'], ['chunks-1', 'chunks-1'], ['mine', null]] as const) {
    const expected = await bySet(setId);
    const ids = await sets.phraseIds(id);
    expect(ids).toHaveLength(expected.length);
    expect([...ids].sort()).toEqual([...expected].sort());
    // The order of phrases.list().
    expect(ids).toEqual(order.filter((x) => expected.includes(x)));
  }
  expect(await sets.phraseIds('mine')).toHaveLength(3);
  await expect(sets.phraseIds('nope')).rejects.toThrow();
});

test('setTags replaces the tags', async () => {
  const sets = phraseSetRepository(await newDatabase());
  await sets.setTags('default', [' 旅行 ', '', '会議', '旅行']);
  const tags = async () => Object.fromEntries((await sets.list()).map((s) => [s.id, s.tags]));
  expect(await tags()).toEqual({ default: ['旅行', '会議'], 'chunks-1': ['ビジネス', '日常'] });
  await sets.setTags('default', []);
  expect(await tags()).toEqual({ default: [], 'chunks-1': ['ビジネス', '日常'] });
  await expect(sets.setTags('nope', ['旅行'])).rejects.toThrow();
  expect(await tags()).toEqual({ default: [], 'chunks-1': ['ビジネス', '日常'] });
});

test('setTags is all or none', async () => {
  const db = await newDatabase();
  const before = await db.getAllAsync('SELECT * FROM set_tags ORDER BY setId, position', []);
  // The old tags have gone already when the second insert throws.
  let inserts = 0;
  const failing: Database = {
    execAsync: (sql) => db.execAsync(sql),
    getAllAsync: (sql, params) => db.getAllAsync(sql, params),
    runAsync: async (sql, params) => {
      if (sql.includes('INSERT') && ++inserts === 2) throw new Error('disk full');
      return db.runAsync(sql, params);
    },
  };
  await expect(phraseSetRepository(failing).setTags('default', ['旅行', '朝', '夜'])).rejects.toThrow('disk full');
  expect(await db.getAllAsync('SELECT * FROM set_tags ORDER BY setId, position', [])).toEqual(before);
  // The transaction is closed: the next one can begin.
  await phraseSetRepository(db).setTags('default', ['旅行']);
  expect((await phraseSetRepository(db).list())[0].tags).toEqual(['旅行']);
});

test('list on a database with no set', async () => {
  const sets = phraseSetRepository(await createTestDatabase());
  expect(await sets.list()).toEqual([]);
});

async function withLearnerData(db: Database) {
  const phrases = phraseRepository(db);
  const attempts = attemptRepository(db);
  const own = await phrases.add({ native: 'おはよう', target: 'Good morning' });
  await attempts.add(own.id, 'ok');
  const defaults = await db.getAllAsync<{ id: string }>('SELECT id FROM phrases WHERE setId = ?', ['default']);
  const chunk = (await db.getAllAsync<{ id: string }>('SELECT id FROM phrases WHERE setId = ?', ['chunks-1']))[0];
  await attempts.add(chunk.id, 'ng');
  await attempts.add(defaults[0].id, 'ok');
  await attempts.add(defaults[1].id, 'ng');
  return { own, chunk, defaults };
}

test('remove deletes the set and its attempts only', async () => {
  const db = await newDatabase();
  const { own, chunk, defaults } = await withLearnerData(db);
  // A default phrase the learner corrected still belongs to the set and goes out with it.
  await phraseRepository(db).update(defaults[2].id, { native: '直した', target: 'Fixed' });
  await attemptRepository(db).add(defaults[2].id, 'ok');
  const attemptsBefore = await countAll(db, 'attempts');
  expect(attemptsBefore).toBe(5);

  await phraseSetRepository(db).remove('default');

  expect(await countBySet(db, 'default')).toBe(0);
  expect(await db.getAllAsync('SELECT id FROM phrases WHERE id = ?', [defaults[2].id])).toEqual([]);
  expect(await countBySet(db, 'chunks-1')).toBe(CHUNK_PHRASES);
  expect(await countAll(db, 'phrases')).toBe(CHUNK_PHRASES + 1);
  const left = await db.getAllAsync<{ phraseId: string }>('SELECT phraseId FROM attempts ORDER BY phraseId', []);
  expect(left.map((a) => a.phraseId).sort()).toEqual([own.id, chunk.id].sort());
});

test('remove is all or none', async () => {
  const db = await newDatabase();
  await withLearnerData(db);
  const phrasesBefore = await db.getAllAsync('SELECT * FROM phrases ORDER BY id', []);
  const attemptsBefore = await db.getAllAsync('SELECT * FROM attempts ORDER BY id', []);
  // The phrases cannot be deleted: the attempts have already gone when this throws.
  const failing: Database = {
    execAsync: (sql) => db.execAsync(sql),
    getAllAsync: (sql, params) => db.getAllAsync(sql, params),
    runAsync: async (sql, params) => {
      if (sql.includes('DELETE FROM phrases')) throw new Error('disk full');
      return db.runAsync(sql, params);
    },
  };
  await expect(phraseSetRepository(failing).remove('default')).rejects.toThrow('disk full');
  expect(await db.getAllAsync('SELECT * FROM phrases ORDER BY id', [])).toEqual(phrasesBefore);
  expect(await db.getAllAsync('SELECT * FROM attempts ORDER BY id', [])).toEqual(attemptsBefore);
  // The transaction is closed: the next one can begin.
  await phraseSetRepository(db).remove('default');
  expect(await countBySet(db, 'default')).toBe(0);
});

test('add puts a set back once', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  const defaults = await db.getAllAsync<{ id: string }>('SELECT id FROM phrases WHERE setId = ?', ['default']);
  await attemptRepository(db).add(defaults[0].id, 'ok');
  await sets.remove('default');
  expect(await countAll(db, 'attempts')).toBe(0);

  await sets.add('default');
  expect(await countBySet(db, 'default')).toBe(DEFAULT_SET.phrases.length);
  expect(DEFAULT_SET.phrases.length).toBe(30);
  expect(await countAll(db, 'attempts')).toBe(0);
  expect((await sets.list())[0].on).toBe(true);

  // Already in: nothing is added.
  await sets.add('default');
  await sets.add('chunks-1');
  expect(await countBySet(db, 'default')).toBe(30);
  expect(await countBySet(db, 'chunks-1')).toBe(64);

  // The chunk set comes back with the chunkId of each phrase.
  await sets.remove('chunks-1');
  expect(await countBySet(db, 'chunks-1')).toBe(0);
  await sets.add('chunks-1');
  const rows = await db.getAllAsync<{ native: string; chunkId: string }>(
    'SELECT native, chunkId FROM phrases WHERE setId = ?',
    ['chunks-1'],
  );
  expect(rows).toHaveLength(64);
  const expected = CHUNK_SET.chunks.flatMap((c) => c.phrases.map((p) => `${c.id}|${p.native}`));
  expect(rows.map((r) => `${r.chunkId}|${r.native}`).sort()).toEqual([...expected].sort());

  await expect(sets.add('nope')).rejects.toThrow();
  await expect(sets.remove('nope')).rejects.toThrow();
  expect(await countAll(db, 'phrases')).toBe(94);
});
