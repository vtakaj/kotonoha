import { createTestDatabase } from './testDatabase';
import { phraseRepository } from './phraseRepository';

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
