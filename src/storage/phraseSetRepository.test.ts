import { CHUNK_SET } from '../phraseSets/chunkSet';
import { DEFAULT_SET } from '../phraseSets/defaultSet';
import { DAILY_SETS } from '../phraseSets/dailySets';
import { HEALTH_SET } from '../phraseSets/healthSet';
import { MORE_SETS } from '../phraseSets/moreSets';
import { attemptRepository } from './attemptRepository';
import type { Database } from './database';
import { phraseRepository } from './phraseRepository';
import { NameTakenError, phraseSetRepository } from './phraseSetRepository';
import { addChunkSet, addMoreSets, addPhraseSet, prepareDatabase } from './phraseSets';
import { createTestDatabase, versionElevenDatabase } from './testDatabase';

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
  expect(CHUNK_PHRASES).toBe(74);
  expect(await sets.list()).toEqual([
    { id: 'default', name: '会議のひとこと', size: '30フレーズ', on: true, tags: ['ビジネス', '会議'] },
    { id: 'chunks-1', name: '型で言う', size: '37の型・74フレーズ', on: true, tags: ['ビジネス', '日常'] },
  ]);
  // A set with no phrase is left out.
  await sets.remove('default');
  expect(await sets.list()).toEqual([
    { id: 'chunks-1', name: '型で言う', size: '37の型・74フレーズ', on: true, tags: ['ビジネス', '日常'] },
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
  expect(await countBySet(db, 'chunks-1')).toBe(74);

  // The chunk set comes back with the chunkId of each phrase.
  await sets.remove('chunks-1');
  expect(await countBySet(db, 'chunks-1')).toBe(0);
  await sets.add('chunks-1');
  const rows = await db.getAllAsync<{ native: string; chunkId: string }>(
    'SELECT native, chunkId FROM phrases WHERE setId = ?',
    ['chunks-1'],
  );
  expect(rows).toHaveLength(74);
  const expected = CHUNK_SET.chunks.flatMap((c) => c.phrases.map((p) => `${c.id}|${p.native}`));
  expect(rows.map((r) => `${r.chunkId}|${r.native}`).sort()).toEqual([...expected].sort());

  await expect(sets.add('nope')).rejects.toThrow();
  await expect(sets.remove('nope')).rejects.toThrow();
  expect(await countAll(db, 'phrases')).toBe(104);
});

// ---- Spec 049: phrase sets of one's own ----

const rowCount = async (db: Database, table: 'phrase_sets' | 'set_tags' | 'set_off') =>
  (await db.getAllAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`, []))[0].n;
const tagsOf = (db: Database, id: string) =>
  db.getAllAsync<{ tag: string }>('SELECT tag FROM set_tags WHERE setId = ? ORDER BY position', [id]).then((r) => r.map((x) => x.tag));

test('create', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  expect(await sets.own()).toEqual([]);
  const id = await sets.create(' 旅行で使う ', ['日常', '', '日常']);
  expect(typeof id).toBe('string');
  expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  const second = await sets.create('会話', []);
  expect(second).not.toBe(id);
  expect(await sets.own()).toEqual([
    { id, name: '旅行で使う', size: '0フレーズ', tags: ['日常'], on: true },
    { id: second, name: '会話', size: '0フレーズ', tags: [], on: true },
  ]);
  // The tags are trimmed, a repeated one is kept once, and the order is the given one.
  const third = await sets.create('三つ目', [' 朝 ', '夜', '朝', '  ', '昼']);
  expect((await sets.own())[2].tags).toEqual(['朝', '夜', '昼']);
  expect(await tagsOf(db, third)).toEqual(['朝', '夜', '昼']);
  // The row is in phrase_sets, and the sets of the app are as they were.
  expect(await db.getAllAsync('SELECT id, name FROM phrase_sets ORDER BY rowid', [])).toEqual([
    { id, name: '旅行で使う' },
    { id: second, name: '会話' },
    { id: third, name: '三つ目' },
  ]);
  expect((await sets.list()).map((s) => s.id)).toEqual(['default', 'chunks-1']);
  expect(await sets.count(id)).toBe(0);
});

test('create rejects an empty or used name', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  await sets.create('旅行で使う', ['日常']);
  const rowsBefore = await db.getAllAsync('SELECT * FROM phrase_sets ORDER BY rowid', []);
  const tagsBefore = await db.getAllAsync('SELECT * FROM set_tags ORDER BY setId, position', []);

  const empty = await sets.create('', []).then(
    () => null,
    (e: unknown) => e,
  );
  expect(empty).toBeInstanceOf(Error);
  expect(empty).not.toBeInstanceOf(NameTakenError);
  await expect(sets.create('   ', ['日常'])).rejects.toThrow();

  for (const name of ['会議のひとこと', '型で言う', '自分のフレーズ', '旅行で使う', ' 旅行で使う ']) {
    const e = await sets.create(name, ['新しい']).then(
      () => null,
      (x: unknown) => x,
    );
    expect(e).toBeInstanceOf(NameTakenError);
  }
  expect(await db.getAllAsync('SELECT * FROM phrase_sets ORDER BY rowid', [])).toEqual(rowsBefore);
  expect(await db.getAllAsync('SELECT * FROM set_tags ORDER BY setId, position', [])).toEqual(tagsBefore);
  expect(await sets.own()).toHaveLength(1);
});

test('update', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  const id = await sets.create('旅行で使う', ['日常']);
  await sets.create('会話', []);
  await sets.update(id, ' 旅行 ', ['日常', '会話', '', '会話']);
  expect((await sets.own())[0]).toEqual({ id, name: '旅行', size: '0フレーズ', tags: ['日常', '会話'], on: true });
  // It keeps its place in the order.
  expect((await sets.own()).map((s) => s.name)).toEqual(['旅行', '会話']);
  // A set may keep its own name.
  await sets.update(id, '旅行', []);
  expect((await sets.own())[0]).toMatchObject({ name: '旅行', tags: [] });
  expect(await tagsOf(db, id)).toEqual([]);

  const taken = await sets.update(id, '型で言う', ['x']).then(
    () => null,
    (e: unknown) => e,
  );
  expect(taken).toBeInstanceOf(NameTakenError);
  await expect(sets.update(id, '会話', [])).rejects.toBeInstanceOf(NameTakenError);
  await expect(sets.update(id, '自分のフレーズ', [])).rejects.toBeInstanceOf(NameTakenError);
  await expect(sets.update(id, '会議のひとこと', [])).rejects.toBeInstanceOf(NameTakenError);
  const emptyName = await sets.update(id, ' ', []).then(
    () => null,
    (e: unknown) => e,
  );
  expect(emptyName).toBeInstanceOf(Error);
  expect(emptyName).not.toBeInstanceOf(NameTakenError);
  expect((await sets.own())[0]).toMatchObject({ name: '旅行', tags: [] });

  // Not a set of one's own.
  const tagsBefore = await sets.list();
  await expect(sets.update('default', '会議', ['x'])).rejects.toThrow();
  await expect(sets.update('mine', 'もの', ['x'])).rejects.toThrow();
  await expect(sets.update('chunks-1', 'かた', ['x'])).rejects.toThrow();
  await expect(sets.update('nope', 'なし', ['x'])).rejects.toThrow();
  expect(await sets.list()).toEqual(tagsBefore);
  expect(await db.getAllAsync('SELECT setId FROM set_tags WHERE setId = ?', ['mine'])).toEqual([]);
});

test('update is all or none', async () => {
  const db = await newDatabase();
  const id = await phraseSetRepository(db).create('旅行で使う', ['日常']);
  const before = await phraseSetRepository(db).own();
  // The name has changed and the old tags have gone already when the second insert throws.
  let inserts = 0;
  const failing: Database = {
    execAsync: (sql) => db.execAsync(sql),
    getAllAsync: (sql, params) => db.getAllAsync(sql, params),
    runAsync: async (sql, params) => {
      if (sql.includes('INSERT') && ++inserts === 2) throw new Error('disk full');
      return db.runAsync(sql, params);
    },
  };
  await expect(phraseSetRepository(failing).update(id, '旅行', ['朝', '夜', '昼'])).rejects.toThrow('disk full');
  expect(await phraseSetRepository(db).own()).toEqual(before);
  // The transaction is closed: the next one can begin.
  await phraseSetRepository(db).update(id, '旅行', ['朝']);
  expect((await phraseSetRepository(db).own())[0]).toMatchObject({ name: '旅行', tags: ['朝'] });
});

test('create is all or none', async () => {
  const db = await newDatabase();
  let inserts = 0;
  const failing: Database = {
    execAsync: (sql) => db.execAsync(sql),
    getAllAsync: (sql, params) => db.getAllAsync(sql, params),
    runAsync: async (sql, params) => {
      if (sql.includes('INSERT INTO set_tags') && ++inserts === 2) throw new Error('disk full');
      return db.runAsync(sql, params);
    },
  };
  await expect(phraseSetRepository(failing).create('旅行で使う', ['朝', '夜'])).rejects.toThrow('disk full');
  expect(await rowCount(db, 'phrase_sets')).toBe(0);
  expect(await phraseSetRepository(db).own()).toEqual([]);
  // The transaction is closed, and the name is free.
  await phraseSetRepository(db).create('旅行で使う', ['朝', '夜']);
  expect(await phraseSetRepository(db).own()).toHaveLength(1);
});

test('the phrases of a set of one\'s own', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  const phrases = phraseRepository(db);
  const id = await sets.create('旅行で使う', []);
  await phrases.add({ native: 'おはよう', target: 'Good morning' });
  await phrases.add({ native: 'ひとつ', target: 'one' }, id);
  await phrases.addMany(
    [
      { native: 'ふたつ', target: 'two' },
      { native: 'みっつ', target: 'three' },
    ],
    id,
  );
  const order = (await phrases.list()).map((p) => p.id);
  const ids = await sets.phraseIds(id);
  expect(ids).toHaveLength(3);
  expect(ids).toEqual(order.filter((x) => ids.includes(x)));
  expect(await sets.count(id)).toBe(3);
  expect((await sets.own())[0]).toEqual({ id, name: '旅行で使う', size: '3フレーズ', tags: [], on: true });
  // A phrase added without a setId has none.
  const mine = await phrases.add({ native: 'ありがとう', target: 'Thank you' });
  expect(await db.getAllAsync('SELECT setId FROM phrases WHERE id = ?', [mine.id])).toEqual([{ setId: null }]);
  expect(await sets.mine()).toEqual({ count: 2, on: true });
  expect(await sets.phraseIds(id)).toEqual(ids);
  // The sets of the app are as they were.
  expect(await sets.count('default')).toBe(30);
  expect((await sets.list()).map((s) => s.size)).toEqual(['30フレーズ', '37の型・74フレーズ']);
});

test('offPhraseIds with a set of one\'s own', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  const phrases = phraseRepository(db);
  const id = await sets.create('旅行で使う', []);
  const other = await sets.create('会話', []);
  const a = await phrases.add({ native: 'ひとつ', target: 'one' }, id);
  const b = await phrases.add({ native: 'ふたつ', target: 'two' }, id);
  await phrases.add({ native: 'よそ', target: 'other' }, other);
  await phrases.add({ native: 'おはよう', target: 'Good morning' });
  expect(await sets.offPhraseIds()).toEqual([]);
  await sets.setOn(id, false);
  expect([...(await sets.offPhraseIds())].sort()).toEqual([a.id, b.id].sort());
  expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([{ setId: id }]);
  expect((await sets.own()).map((s) => [s.name, s.on])).toEqual([
    ['旅行で使う', false],
    ['会話', true],
  ]);
  await sets.setOn(id, true);
  expect(await sets.offPhraseIds()).toEqual([]);
  expect(await rowCount(db, 'set_off')).toBe(0);
  await expect(sets.setOn('nope', false)).rejects.toThrow();
});

async function withTwoOwnSets(db: Database) {
  const sets = phraseSetRepository(db);
  const phrases = phraseRepository(db);
  const attempts = attemptRepository(db);
  const id = await sets.create('旅行で使う', ['日常', '会話']);
  const other = await sets.create('仕事', ['ビジネス']);
  const a = await phrases.add({ native: 'ひとつ', target: 'one' }, id);
  const b = await phrases.add({ native: 'ふたつ', target: 'two' }, id);
  const c = await phrases.add({ native: 'よそ', target: 'other' }, other);
  const mine = await phrases.add({ native: 'おはよう', target: 'Good morning' });
  await attempts.add(a.id, 'ok');
  await attempts.add(a.id, 'ng');
  await attempts.add(b.id, 'ok');
  await attempts.add(c.id, 'ok');
  await attempts.add(mine.id, 'ng');
  await sets.setOn(id, false);
  await sets.setOn(other, false);
  return { id, other, a, b, c, mine };
}

test('delete', async () => {
  const db = await newDatabase();
  const { id, other, c, mine } = await withTwoOwnSets(db);
  const sets = phraseSetRepository(db);
  const defaultTags = await tagsOf(db, 'default');
  const phrasesBefore = await countAll(db, 'phrases');

  await sets.delete(id);

  expect(await sets.own()).toEqual([{ id: other, name: '仕事', size: '1フレーズ', tags: ['ビジネス'], on: false }]);
  expect(await countBySet(db, id)).toBe(0);
  expect(await countAll(db, 'phrases')).toBe(phrasesBefore - 2);
  expect(await tagsOf(db, id)).toEqual([]);
  expect(await db.getAllAsync('SELECT setId FROM set_off ORDER BY setId', [])).toEqual([{ setId: other }]);
  expect(await db.getAllAsync('SELECT id FROM phrase_sets', [])).toEqual([{ id: other }]);
  // The attempts of its phrases are gone; no others.
  const left = await db.getAllAsync<{ phraseId: string }>('SELECT phraseId FROM attempts ORDER BY phraseId', []);
  expect(left.map((x) => x.phraseId).sort()).toEqual([c.id, mine.id].sort());
  // Nothing of another set.
  expect(await tagsOf(db, other)).toEqual(['ビジネス']);
  expect(await tagsOf(db, 'default')).toEqual(defaultTags);
  expect(await countBySet(db, 'default')).toBe(30);
  expect(await countBySet(db, 'chunks-1')).toBe(74);
  // Gone for good: no count, no tags, and its name is free again.
  await expect(sets.count(id)).rejects.toThrow();
  await expect(sets.delete(id)).rejects.toThrow();
  await sets.create('旅行で使う', []);
});

test('delete is all or none', async () => {
  const db = await newDatabase();
  const { id } = await withTwoOwnSets(db);
  const tables = ['phrase_sets', 'phrases', 'attempts', 'set_tags', 'set_off'] as const;
  const snapshot = async () => Object.fromEntries(await Promise.all(tables.map(async (t) => [t, await db.getAllAsync(`SELECT * FROM ${t} ORDER BY rowid`, [])])));
  const before = await snapshot();
  // The attempts, phrases, tags and set_off row have gone already when the last delete throws.
  const failing: Database = {
    execAsync: (sql) => db.execAsync(sql),
    getAllAsync: (sql, params) => db.getAllAsync(sql, params),
    runAsync: async (sql, params) => {
      if (sql.includes('DELETE FROM phrase_sets')) throw new Error('disk full');
      return db.runAsync(sql, params);
    },
  };
  await expect(phraseSetRepository(failing).delete(id)).rejects.toThrow('disk full');
  expect(await snapshot()).toEqual(before);
  // The transaction is closed: the next one can begin.
  await phraseSetRepository(db).delete(id);
  expect(await countBySet(db, id)).toBe(0);
});

test('delete rejects a set that is not one of one\'s own', async () => {
  const db = await newDatabase();
  const { a } = await withTwoOwnSets(db);
  const sets = phraseSetRepository(db);
  const phrasesBefore = await countAll(db, 'phrases');
  const attemptsBefore = await countAll(db, 'attempts');
  await expect(sets.delete('default')).rejects.toThrow();
  await expect(sets.delete('mine')).rejects.toThrow();
  await expect(sets.delete('chunks-1')).rejects.toThrow();
  await expect(sets.delete('nope')).rejects.toThrow();
  expect(await countAll(db, 'phrases')).toBe(phrasesBefore);
  expect(await countAll(db, 'attempts')).toBe(attemptsBefore);
  expect(await countBySet(db, 'default')).toBe(30);
  expect(await sets.phraseIds('mine')).toHaveLength(1);
  expect((await sets.own()).length).toBe(2);
  expect(a.id).toBeTruthy();
});

test('add and remove reject a set of one\'s own', async () => {
  const db = await newDatabase();
  const { id, a, b } = await withTwoOwnSets(db);
  const sets = phraseSetRepository(db);
  const phrasesBefore = await db.getAllAsync('SELECT * FROM phrases ORDER BY rowid', []);
  const attemptsBefore = await db.getAllAsync('SELECT * FROM attempts ORDER BY rowid', []);
  await expect(sets.add(id)).rejects.toThrow();
  await expect(sets.remove(id)).rejects.toThrow();
  expect(await db.getAllAsync('SELECT * FROM phrases ORDER BY rowid', [])).toEqual(phrasesBefore);
  expect(await db.getAllAsync('SELECT * FROM attempts ORDER BY rowid', [])).toEqual(attemptsBefore);
  expect([...(await sets.phraseIds(id))].sort()).toEqual([a.id, b.id].sort());
  await expect(sets.add('mine')).rejects.toThrow();
  await expect(sets.remove('mine')).rejects.toThrow();
});

describe('the sets of spec 094', () => {
  // A database that was at version 8 with both sets, brought to 9 by prepareDatabase.
  async function databaseWithMore() {
    const db = await newDatabase();
    await db.execAsync('PRAGMA user_version = 8');
    await prepareDatabase(db);
    return db;
  }

  const MORE_INFO = MORE_SETS.map((s) => ({
    id: s.id,
    name: s.name,
    size: `${s.phrases.length}フレーズ`,
    on: false,
    tags: s.tags,
  }));
  // 体調が悪いとき (spec 096) is listed after the eight.
  const HEALTH_INFO = { id: 'feeling-unwell', name: '体調が悪いとき', size: '10フレーズ', on: false, tags: ['日常'] };
  // The seven sets of spec 145 are listed after it.
  const DAILY_INFO = DAILY_SETS.map((s) => ({ id: s.id, name: s.name, size: '10フレーズ', on: false, tags: s.tags }));

  test('list gives the eight sets after the two, off, with their names, sizes and tags', async () => {
    const sets = phraseSetRepository(await databaseWithMore());
    expect(await sets.list()).toEqual([
      { id: 'default', name: '会議のひとこと', size: '30フレーズ', on: true, tags: ['ビジネス', '会議'] },
      { id: 'chunks-1', name: '型で言う', size: '37の型・74フレーズ', on: true, tags: ['ビジネス', '日常'] },
      ...MORE_INFO,
      HEALTH_INFO,
      ...DAILY_INFO,
    ]);
    expect((await sets.list()).slice(2).map((s) => s.size)).toEqual([
      '9フレーズ',
      '7フレーズ',
      '10フレーズ',
      '9フレーズ',
      '8フレーズ',
      '9フレーズ',
      '9フレーズ',
      '10フレーズ',
      '10フレーズ',
      ...DAILY_SETS.map(() => '10フレーズ'),
    ]);
  });

  test('their phrases are off until a set is turned on', async () => {
    const db = await databaseWithMore();
    const sets = phraseSetRepository(db);
    const all = (await Promise.all([...MORE_SETS, HEALTH_SET, ...DAILY_SETS].map((s) => sets.phraseIds(s.id)))).flat();
    expect(all).toHaveLength(151);
    expect([...(await sets.offPhraseIds())].sort()).toEqual([...all].sort());
    await sets.setOn('family', true);
    const family = await sets.phraseIds('family');
    expect(family).toHaveLength(9);
    expect(await sets.offPhraseIds()).toHaveLength(142);
    expect(await sets.offPhraseIds()).not.toContain(family[0]);
    expect((await sets.list()).find((s) => s.id === 'family')?.on).toBe(true);
    await sets.setTags('family', ['日常', '家族']);
    expect((await sets.list()).find((s) => s.id === 'family')?.tags).toEqual(['日常', '家族']);
    // The phrases are listed in the order of the set.
    const rows = await Promise.all(family.map((id) => db.getAllAsync<{ native: string }>('SELECT native FROM phrases WHERE id = ?', [id])));
    expect(rows.map((r) => r[0].native)).toEqual(MORE_SETS.find((s) => s.id === 'family')?.phrases.map((p) => p.native));
  });

  test('remove and add put one of them back once, keeping its OFF and tags', async () => {
    const db = await databaseWithMore();
    const sets = phraseSetRepository(db);
    await sets.remove('small-talk');
    expect(await sets.count('small-talk')).toBe(0);
    expect((await sets.list()).map((s) => s.id)).not.toContain('small-talk');
    await sets.add('small-talk');
    await sets.add('small-talk');
    expect(await sets.count('small-talk')).toBe(8);
    expect((await sets.list()).find((s) => s.id === 'small-talk')).toEqual({
      id: 'small-talk',
      name: '雑談をつなぐ',
      size: '8フレーズ',
      on: false,
      tags: ['日常'],
    });
    expect(await sets.offPhraseIds()).toHaveLength(151);
  });

  test('a set of one\'s own cannot take the name of one of them', async () => {
    const sets = phraseSetRepository(await databaseWithMore());
    for (const s of [...MORE_SETS, HEALTH_SET]) {
      await expect(sets.create(s.name, [])).rejects.toBeInstanceOf(NameTakenError);
    }
    const id = await sets.create('私のセット', []);
    await expect(sets.update(id, '前置詞チャンク', [])).rejects.toBeInstanceOf(NameTakenError);
    expect((await sets.own()).map((s) => s.name)).toEqual(['私のセット']);
  });

  test('a set of one\'s own made before with one of the names keeps it when its tags change', async () => {
    const db = await databaseWithMore();
    const sets = phraseSetRepository(db);
    // Made before this version, when the name was free.
    await db.runAsync('INSERT INTO phrase_sets (id, name, createdAt) VALUES (?, ?, ?)', ['mine-1', '家族と話す', '2026-01-01T00:00:00.000Z']);
    await sets.update('mine-1', '家族と話す', ['家族']);
    expect(await sets.own()).toEqual([{ id: 'mine-1', name: '家族と話す', size: '0フレーズ', on: true, tags: ['家族'] }]);
    await expect(sets.update('mine-1', '雑談をつなぐ', [])).rejects.toBeInstanceOf(NameTakenError);
    await expect(sets.create('家族と話す', [])).rejects.toBeInstanceOf(NameTakenError);
    // Both are listed.
    expect((await sets.list()).some((s) => s.name === '家族と話す')).toBe(true);
  });
});

describe('the sets of spec 096', () => {
  // A database that was at version 9 with both sets and the eight, brought to 10 by prepareDatabase.
  async function databaseWithHealth() {
    const db = await newDatabase();
    await addMoreSets(db, MORE_SETS);
    await db.execAsync('PRAGMA user_version = 9');
    await prepareDatabase(db);
    return db;
  }

  test('list gives 体調が悪いとき last, off, with its name, size and tag', async () => {
    const list = await phraseSetRepository(await databaseWithHealth()).list();
    expect(list).toHaveLength(18);
    expect(list.slice(0, 10).map((s) => s.id)).toEqual(['default', 'chunks-1', ...MORE_SETS.map((s) => s.id)]);
    expect(list[10]).toEqual({ id: 'feeling-unwell', name: '体調が悪いとき', size: '10フレーズ', on: false, tags: ['日常'] });
  });

  test('its phrases are off until the set is turned on', async () => {
    const db = await databaseWithHealth();
    const sets = phraseSetRepository(db);
    const health = await sets.phraseIds('feeling-unwell');
    expect(health).toHaveLength(10);
    const all = (await Promise.all([...MORE_SETS, ...DAILY_SETS].map((s) => sets.phraseIds(s.id)))).flat();
    expect([...(await sets.offPhraseIds())].sort()).toEqual([...all, ...health].sort());
    await sets.setOn('feeling-unwell', true);
    expect(await sets.offPhraseIds()).toHaveLength(141);
    expect(await sets.offPhraseIds()).not.toContain(health[0]);
    expect((await sets.list()).find((s) => s.id === 'feeling-unwell')?.on).toBe(true);
    await sets.setTags('feeling-unwell', ['日常', '体調']);
    expect((await sets.list()).find((s) => s.id === 'feeling-unwell')?.tags).toEqual(['日常', '体調']);
    // The phrases are in the order of the set.
    const rows = await Promise.all(health.map((id) => db.getAllAsync<{ native: string }>('SELECT native FROM phrases WHERE id = ?', [id])));
    expect(rows.map((r) => r[0].native)).toEqual(HEALTH_SET.phrases.map((p) => p.native));
  });

  test('remove and add put it back once, keeping its OFF and tag', async () => {
    const db = await databaseWithHealth();
    const sets = phraseSetRepository(db);
    await sets.remove('feeling-unwell');
    expect(await sets.count('feeling-unwell')).toBe(0);
    expect((await sets.list()).map((s) => s.id)).not.toContain('feeling-unwell');
    await sets.add('feeling-unwell');
    await sets.add('feeling-unwell');
    expect(await sets.count('feeling-unwell')).toBe(10);
    expect((await sets.list()).find((s) => s.id === 'feeling-unwell')).toEqual({
      id: 'feeling-unwell',
      name: '体調が悪いとき',
      size: '10フレーズ',
      on: false,
      tags: ['日常'],
    });
    expect(await sets.offPhraseIds()).toHaveLength(151);
  });

  test('a set of one\'s own cannot take its name, but one made before keeps it when its tags change', async () => {
    const db = await databaseWithHealth();
    const sets = phraseSetRepository(db);
    await expect(sets.create('体調が悪いとき', [])).rejects.toBeInstanceOf(NameTakenError);
    const id = await sets.create('私のセット', []);
    await expect(sets.update(id, '体調が悪いとき', [])).rejects.toBeInstanceOf(NameTakenError);
    // Made before this version, when the name was free.
    await db.runAsync('INSERT INTO phrase_sets (id, name, createdAt) VALUES (?, ?, ?)', ['mine-1', '体調が悪いとき', '2026-01-01T00:00:00.000Z']);
    await sets.update('mine-1', '体調が悪いとき', ['体調']);
    expect((await sets.own()).find((s) => s.id === 'mine-1')).toEqual({ id: 'mine-1', name: '体調が悪いとき', size: '0フレーズ', on: true, tags: ['体調'] });
    // Both are kept: the set of the app in list, the one made before in own.
    expect((await sets.list()).filter((s) => s.name === '体調が悪いとき').map((s) => s.id)).toEqual(['feeling-unwell']);
  });
});

describe('the sets of spec 145', () => {
  // A database that was at version 11, brought to 12 by prepareDatabase.
  async function databaseWithDaily() {
    const db = await versionElevenDatabase();
    await prepareDatabase(db);
    return db;
  }

  test('list gives the seven sets after 体調が悪いとき, in the order of the issue, off, with their sizes and tags (spec 145)', async () => {
    const list = await phraseSetRepository(await databaseWithDaily()).list();
    expect(list).toHaveLength(18);
    expect(list[10].id).toBe('feeling-unwell');
    expect(list.slice(11)).toEqual(DAILY_SETS.map((s) => ({ id: s.id, name: s.name, size: '10フレーズ', on: false, tags: s.tags })));
  });

  test('remove and add put one of the seven back once, still off; its name cannot be taken (spec 145)', async () => {
    const db = await databaseWithDaily();
    const sets = phraseSetRepository(db);
    await sets.remove('restaurant');
    expect((await sets.list()).map((s) => s.id)).not.toContain('restaurant');
    await sets.add('restaurant');
    await sets.add('restaurant');
    expect(await sets.count('restaurant')).toBe(10);
    expect((await sets.list()).find((s) => s.id === 'restaurant')?.on).toBe(false);
    expect((await sets.list()).find((s) => s.id === 'restaurant')?.tags).toEqual(['日常']);
    for (const s of DAILY_SETS) await expect(sets.create(s.name, [])).rejects.toBeInstanceOf(NameTakenError);
  });
});
