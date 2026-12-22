import { createTestDatabase } from './testDatabase';
import { attemptRepository } from './attemptRepository';
import type { AttemptResult } from './types';

test('a saved attempt can be read back', async () => {
  const repo = attemptRepository(await createTestDatabase());
  const saved = await repo.add('phrase-1', 'ok');
  const [read] = await repo.list();
  expect(read).toEqual(saved);
  expect(read).toEqual({
    id: expect.stringMatching(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/),
    phraseId: 'phrase-1',
    result: 'ok',
    at: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/),
  });
});

test('an unknown result is refused', async () => {
  const repo = attemptRepository(await createTestDatabase());
  await expect(repo.add('phrase-1', 'maybe' as AttemptResult)).rejects.toThrow();
  expect(await repo.list()).toEqual([]);
});

describe('the time of a card (R-31)', () => {
  test('the time of a card is saved and read back, rounded to a whole millisecond', async () => {
    const db = await createTestDatabase();
    const repo = attemptRepository(db);
    const saved = await repo.add('phrase-1', 'ng', 7480.4);
    expect(saved.durationMs).toBe(7480);
    const [read] = await repo.list();
    expect(read).toEqual(saved);
    expect(await db.getAllAsync('SELECT durationMs FROM attempts', [])).toEqual([{ durationMs: 7480 }]);
  });

  test('the whole time is kept; the 60 seconds cut is made when it is summed', async () => {
    const repo = attemptRepository(await createTestDatabase());
    await repo.add('phrase-1', 'ok', 95_000);
    expect((await repo.list())[0].durationMs).toBe(95_000);
  });

  test('an attempt without time is saved as NULL and read without durationMs', async () => {
    const db = await createTestDatabase();
    const repo = attemptRepository(db);
    const saved = await repo.add('phrase-1', 'ok');
    expect(saved).not.toHaveProperty('durationMs');
    expect(await db.getAllAsync('SELECT durationMs FROM attempts', [])).toEqual([{ durationMs: null }]);
    const [read] = await repo.list();
    expect(read).not.toHaveProperty('durationMs');
    expect(read).toEqual(saved);
  });

  test('a time that is not a number is not saved, and a negative time is saved as 0', async () => {
    const db = await createTestDatabase();
    const repo = attemptRepository(db);
    await repo.add('phrase-1', 'ok', Number.NaN);
    await repo.add('phrase-2', 'ok', -3);
    expect(await db.getAllAsync('SELECT phraseId, durationMs FROM attempts ORDER BY phraseId', [])).toEqual([
      { phraseId: 'phrase-1', durationMs: null },
      { phraseId: 'phrase-2', durationMs: 0 },
    ]);
  });
});
