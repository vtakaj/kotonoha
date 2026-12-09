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
