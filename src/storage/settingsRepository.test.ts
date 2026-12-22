import { createTestDatabase } from './testDatabase';
import { settingsRepository } from './settingsRepository';

const stored = async (db: Awaited<ReturnType<typeof createTestDatabase>>) =>
  db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings', []);

test('the delay is 7000 with no row', async () => {
  const repo = settingsRepository(await createTestDatabase());
  expect(await repo.answerDelayMs()).toBe(7000);
});

test('the delay is 7000 for a stored value outside the four', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  for (const value of ['1000', '2000', 'abc', '4000', 'x', '', '3000.5', '03000']) {
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['answerDelayMs', value]);
    expect(await repo.answerDelayMs()).toBe(7000);
    // reading writes nothing
    expect(await stored(db)).toEqual([{ key: 'answerDelayMs', value }]);
  }
});

test('each of the four stored values is read back', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  for (const ms of [3000, 5000, 7000, 9000]) {
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['answerDelayMs', String(ms)]);
    expect(await repo.answerDelayMs()).toBe(ms);
  }
});

test('a saved delay is read back', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  await repo.setAnswerDelayMs(3000);
  expect(await repo.answerDelayMs()).toBe(3000);
  await repo.setAnswerDelayMs(9000);
  expect(await repo.answerDelayMs()).toBe(9000);
  expect(await stored(db)).toEqual([{ key: 'answerDelayMs', value: '9000' }]);
});

test('first-words mode is off with no row and for any value but 1', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  expect(await repo.firstWordsOnly()).toBe(false);
  for (const value of ['0', '', 'true', 'on', '2']) {
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['firstWordsOnly', value]);
    expect(await repo.firstWordsOnly()).toBe(false);
  }
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['firstWordsOnly', '1']);
  expect(await repo.firstWordsOnly()).toBe(true);
});

test('first-words mode is stored as 1 or 0, beside the delay', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  await repo.setAnswerDelayMs(5000);
  await repo.setFirstWordsOnly(true);
  expect(await repo.firstWordsOnly()).toBe(true);
  expect(await repo.answerDelayMs()).toBe(5000);
  expect(await stored(db)).toEqual(
    expect.arrayContaining([
      { key: 'answerDelayMs', value: '5000' },
      { key: 'firstWordsOnly', value: '1' },
    ]),
  );
  await repo.setFirstWordsOnly(false);
  expect(await repo.firstWordsOnly()).toBe(false);
  const rows = await stored(db);
  expect(rows).toHaveLength(2);
  expect(rows).toEqual(
    expect.arrayContaining([
      { key: 'answerDelayMs', value: '5000' },
      { key: 'firstWordsOnly', value: '0' },
    ]),
  );
});

test('a delay outside the four is refused and nothing is written', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  await expect(repo.setAnswerDelayMs(4000)).rejects.toThrow();
  expect(await stored(db)).toEqual([]);
  await expect(repo.setAnswerDelayMs(1000)).rejects.toThrow();
  await expect(repo.setAnswerDelayMs(2000)).rejects.toThrow();
  expect(await stored(db)).toEqual([]);
  await repo.setAnswerDelayMs(3000);
  await expect(repo.setAnswerDelayMs(0)).rejects.toThrow();
  await expect(repo.setAnswerDelayMs(Number.NaN)).rejects.toThrow();
  expect(await stored(db)).toEqual([{ key: 'answerDelayMs', value: '3000' }]);
});

test('the daily notification is off with no row and for any value but 1, and is stored as 1 or 0', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  expect(await repo.dailyNotice()).toBe(false);
  for (const value of ['0', '', 'true', 'on']) {
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['dailyNotice', value]);
    expect(await repo.dailyNotice()).toBe(false);
  }
  await repo.setDailyNotice(true);
  expect(await repo.dailyNotice()).toBe(true);
  expect(await stored(db)).toEqual([{ key: 'dailyNotice', value: '1' }]);
  await repo.setDailyNotice(false);
  expect(await stored(db)).toEqual([{ key: 'dailyNotice', value: '0' }]);
});

test('the notification time is 8:00 with no row and for a stored value that is not a half hour of the day', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  expect(await repo.noticeMinutes()).toBe(480);
  for (const value of ['', 'abc', '-30', '1440', '485', '480.0', '8:00']) {
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['noticeMinutes', value]);
    expect(await repo.noticeMinutes()).toBe(480);
  }
  for (const minutes of [0, 30, 450, 1410]) {
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['noticeMinutes', String(minutes)]);
    expect(await repo.noticeMinutes()).toBe(minutes);
  }
});

test('a saved notification time is read back; one off the half hours is refused and nothing is written', async () => {
  const db = await createTestDatabase();
  const repo = settingsRepository(db);
  await repo.setNoticeMinutes(1290);
  expect(await repo.noticeMinutes()).toBe(1290);
  for (const bad of [-30, 1440, 485, Number.NaN, 7.5]) await expect(repo.setNoticeMinutes(bad)).rejects.toThrow();
  expect(await stored(db)).toEqual([{ key: 'noticeMinutes', value: '1290' }]);
});
