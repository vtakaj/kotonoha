import { createTestDatabase } from './testDatabase';
import { settingsRepository } from './settingsRepository';

const stored = async (db: Awaited<ReturnType<typeof createTestDatabase>>) =>
  db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings', []);

test('the delay is 2000 with no row', async () => {
  const repo = settingsRepository(await createTestDatabase());
  expect(await repo.answerDelayMs()).toBe(2000);
});

test('the delay is 2000 for a stored value outside the four', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  for (const value of ['4000', 'x', '', '3000.5', '03000']) {
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['answerDelayMs', value]);
    expect(await repo.answerDelayMs()).toBe(2000);
  }
});

test('each of the four stored values is read back', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  for (const ms of [1000, 2000, 3000, 5000]) {
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['answerDelayMs', String(ms)]);
    expect(await repo.answerDelayMs()).toBe(ms);
  }
});

test('a saved delay is read back', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  await repo.setAnswerDelayMs(3000);
  expect(await repo.answerDelayMs()).toBe(3000);
  await repo.setAnswerDelayMs(5000);
  expect(await repo.answerDelayMs()).toBe(5000);
  expect(await stored(db)).toEqual([{ key: 'answerDelayMs', value: '5000' }]);
});

test('a delay outside the four is refused and nothing is written', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  await expect(repo.setAnswerDelayMs(4000)).rejects.toThrow();
  expect(await stored(db)).toEqual([]);
  await repo.setAnswerDelayMs(1000);
  await expect(repo.setAnswerDelayMs(0)).rejects.toThrow();
  await expect(repo.setAnswerDelayMs(Number.NaN)).rejects.toThrow();
  expect(await stored(db)).toEqual([{ key: 'answerDelayMs', value: '1000' }]);
});
