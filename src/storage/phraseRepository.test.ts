import { attemptRepository } from './attemptRepository';
import { createTestDatabase } from './testDatabase';
import { phraseRepository } from './phraseRepository';
import { phraseSetRepository } from './phraseSetRepository';

// Three phrases, oldest first in time, so the list shows them newest first.
async function threePhrases(db: Awaited<ReturnType<typeof createTestDatabase>>) {
  const repo = phraseRepository(db);
  const a = await repo.add({ native: '一', target: 'one' });
  const b = await repo.add({ native: '二', target: 'two' });
  const c = await repo.add({ native: '三', target: 'three' });
  return { repo, a, b, c };
}

test('a phrase is updated in place', async () => {
  const { repo, a, b, c } = await threePhrases(await createTestDatabase());
  await repo.update(b.id, { native: ' あ ', target: ' a ' });
  const list = await repo.list();
  expect(list).toEqual([c, { ...b, native: 'あ', target: 'a' }, a]);
});

test('a removed phrase takes its results with it', async () => {
  const db = await createTestDatabase();
  const { repo, a, b, c } = await threePhrases(db);
  const attempts = attemptRepository(db);
  await attempts.add(a.id, 'ok');
  await attempts.add(a.id, 'ng');
  const kept = [
    await attempts.add(b.id, 'ok'),
    await attempts.add(b.id, 'ng'),
    await attempts.add(c.id, 'ok'),
    await attempts.add(c.id, 'ng'),
  ];
  const before = await attempts.list();
  expect(before).toHaveLength(6);
  for (const phrase of [a, b, c]) {
    const own = before.filter((x) => x.phraseId === phrase.id);
    expect(own.map((x) => x.result).sort()).toEqual(['ng', 'ok']);
  }
  await repo.remove(a.id);
  expect((await repo.list()).map((p) => p.id)).not.toContain(a.id);
  expect((await repo.list()).map((p) => p.native)).toEqual(['三', '二']);
  expect(await attempts.list()).toEqual(kept);
});

test('a failed removal removes nothing', async () => {
  const db = await createTestDatabase();
  const { a } = await threePhrases(db);
  const attempts = attemptRepository(db);
  await attempts.add(a.id, 'ok');
  await attempts.add(a.id, 'ng');
  let runs = 0;
  const failing = {
    ...db,
    async runAsync(sql: string, params: (string | number)[]) {
      runs++;
      if (runs === 2) throw new Error('disk full');
      return db.runAsync(sql, params);
    },
  };
  const phrasesBefore = await phraseRepository(db).list();
  const attemptsBefore = await attempts.list();
  await expect(phraseRepository(failing).remove(a.id)).rejects.toThrow('disk full');
  expect(runs).toBe(2);
  expect(await phraseRepository(db).list()).toEqual(phrasesBefore);
  expect(await attempts.list()).toEqual(attemptsBefore);
  expect(attemptsBefore).toHaveLength(2);
});

test('an unknown phrase is refused', async () => {
  const db = await createTestDatabase();
  const { repo, a } = await threePhrases(db);
  const attempts = attemptRepository(db);
  await attempts.add(a.id, 'ok');
  const phrasesBefore = await repo.list();
  const attemptsBefore = await attempts.list();
  await expect(repo.update('missing', { native: 'あ', target: 'a' })).rejects.toThrow(/unknown phrase/);
  await expect(repo.remove('missing')).rejects.toThrow(/unknown phrase/);
  expect(await repo.list()).toEqual(phrasesBefore);
  expect(await attempts.list()).toEqual(attemptsBefore);
});

test('several phrases are saved in the given order', async () => {
  const repo = phraseRepository(await createTestDatabase());
  const before = await repo.add({ native: '前', target: 'before' });
  const saved = await repo.addMany([
    { native: ' 一 ', target: ' one ' },
    { native: '二', target: 'two' },
    { native: '三', target: 'three' },
  ]);
  const list = await repo.list();
  expect(list.map((p) => p.native)).toEqual(['一', '二', '三', '前']);
  expect(list.map((p) => p.target)).toEqual(['one', 'two', 'three', 'before']);
  expect(saved).toEqual(list.slice(0, 3));
  expect(list.slice(0, 3).every((p) => p.nativeLang === 'ja' && p.targetLang === 'en')).toBe(true);
  expect(new Set(list.map((p) => p.id)).size).toBe(4);
  expect(list[3]).toEqual(before);
});

test('a failed save keeps none of the batch', async () => {
  const db = await createTestDatabase();
  const failing = {
    ...db,
    async runAsync(sql: string, params: (string | number)[]) {
      if (params.includes('二')) throw new Error('disk full');
      return db.runAsync(sql, params);
    },
  };
  const repo = phraseRepository(failing);
  await expect(
    repo.addMany([
      { native: '一', target: 'one' },
      { native: '二', target: 'two' },
      { native: '三', target: 'three' },
    ]),
  ).rejects.toThrow('disk full');
  expect(await repo.list()).toEqual([]);
});

test('a saved phrase can be read back', async () => {
  const repo = phraseRepository(await createTestDatabase());
  const saved = await repo.add({ native: '  おはよう \n', target: '\t Good morning  ' });
  const [read] = await repo.list();
  expect(read).toEqual(saved);
  expect(read).toEqual({
    id: expect.stringMatching(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/),
    native: 'おはよう',
    target: 'Good morning',
    nativeLang: 'ja',
    targetLang: 'en',
    createdAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/),
  });
});

// Spec 049
test('add into a set', async () => {
  const db = await createTestDatabase();
  const repo = phraseRepository(db);
  const setId = await phraseSetRepository(db).create('旅行で使う', []);
  const setIds = async () =>
    Object.fromEntries(
      (await db.getAllAsync<{ native: string; setId: string | null }>('SELECT native, setId FROM phrases', [])).map((r) => [r.native, r.setId]),
    );
  await repo.add({ native: '一', target: 'one' }, setId);
  await repo.addMany(
    [
      { native: '二', target: 'two' },
      { native: '三', target: 'three' },
    ],
    setId,
  );
  await repo.add({ native: '外', target: 'outside' });
  await repo.addMany([{ native: '外二', target: 'outside two' }]);
  expect(await setIds()).toEqual({ 一: setId, 二: setId, 三: setId, 外: null, 外二: null });
  // The order of the list is the order of the set.
  const list = await repo.list();
  const ids = await phraseSetRepository(db).phraseIds(setId);
  expect(ids).toEqual(list.filter((p) => ['一', '二', '三'].includes(p.native)).map((p) => p.id));
  expect(list.filter((p) => ids.includes(p.id)).map((p) => p.native)).toEqual(['二', '三', '一']);
});

