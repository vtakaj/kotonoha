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

test('list', async () => {
  const db = await newDatabase();
  const sets = phraseSetRepository(db);
  expect(CHUNK_PHRASES).toBe(40);
  expect(await sets.list()).toEqual([
    { id: 'default', name: '会議のひとこと', size: '30フレーズ', in: true },
    { id: 'chunks-1', name: '型で言う', size: '20の型・40フレーズ', in: true },
  ]);
  await sets.remove('default');
  expect(await sets.list()).toEqual([
    { id: 'default', name: '会議のひとこと', size: '30フレーズ', in: false },
    { id: 'chunks-1', name: '型で言う', size: '20の型・40フレーズ', in: true },
  ]);
});

test('list on a database with no set', async () => {
  const sets = phraseSetRepository(await createTestDatabase());
  expect((await sets.list()).map((s) => [s.id, s.in])).toEqual([
    ['default', false],
    ['chunks-1', false],
  ]);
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
  expect((await sets.list())[0].in).toBe(true);

  // Already in: nothing is added.
  await sets.add('default');
  await sets.add('chunks-1');
  expect(await countBySet(db, 'default')).toBe(30);
  expect(await countBySet(db, 'chunks-1')).toBe(40);

  // The chunk set comes back with the chunkId of each phrase.
  await sets.remove('chunks-1');
  expect(await countBySet(db, 'chunks-1')).toBe(0);
  await sets.add('chunks-1');
  const rows = await db.getAllAsync<{ native: string; chunkId: string }>(
    'SELECT native, chunkId FROM phrases WHERE setId = ?',
    ['chunks-1'],
  );
  expect(rows).toHaveLength(40);
  const expected = CHUNK_SET.chunks.flatMap((c) => c.phrases.map((p) => `${c.id}|${p.native}`));
  expect(rows.map((r) => `${r.chunkId}|${r.native}`).sort()).toEqual([...expected].sort());

  await expect(sets.add('nope')).rejects.toThrow();
  await expect(sets.remove('nope')).rejects.toThrow();
  expect(await countAll(db, 'phrases')).toBe(70);
});
