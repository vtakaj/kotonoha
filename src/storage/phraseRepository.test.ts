import { createTestDatabase } from './testDatabase';
import { phraseRepository } from './phraseRepository';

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
