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

describe('first-run notes (spec 153)', () => {
  test('whether this install gets the notes is undecided with no row and for any value but 1 or 0, and is stored as 1 or 0 (spec 153)', async () => {
    const db = await createTestDatabase();
    const repo = settingsRepository(db);
    expect(await repo.onboarding()).toBeNull();
    for (const value of ['', 'true', 'on', '2']) {
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['onboarding', value]);
      expect(await repo.onboarding()).toBeNull();
    }
    await repo.setOnboarding(true);
    expect(await repo.onboarding()).toBe(true);
    expect(await stored(db)).toEqual([{ key: 'onboarding', value: '1' }]);
    await repo.setOnboarding(false);
    expect(await repo.onboarding()).toBe(false);
    expect(await stored(db)).toEqual([{ key: 'onboarding', value: '0' }]);
  });

  test('a note seen is kept in a row of its own, once however often it is saved; only the six notes are read back, and an unknown one is refused (spec 153)', async () => {
    const db = await createTestDatabase();
    const repo = settingsRepository(db);
    expect(await repo.hintsSeen()).toEqual([]);
    await repo.setHintSeen('said-bubble');
    await repo.setHintSeen('tile-say');
    await repo.setHintSeen('said-bubble');
    expect(await repo.hintsSeen()).toEqual(['said-bubble', 'tile-say']);
    expect(await stored(db)).toEqual(
      expect.arrayContaining([
        { key: 'hintSeen.said-bubble', value: '1' },
        { key: 'hintSeen.tile-say', value: '1' },
      ]),
    );
    expect(await stored(db)).toHaveLength(2);
    // A row that is not one of the six, or not 1, is not read as seen.
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['hintSeen.tour', '1']);
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['hintSeen.practice-lines', '0']);
    expect(await repo.hintsSeen()).toEqual(['said-bubble', 'tile-say']);
    await expect(repo.setHintSeen('tour' as never)).rejects.toThrow();
    expect(await stored(db)).toHaveLength(4);
    for (const name of ['practice-lines', 'tile-patterns', 'tile-continue', 'tile-challenge'] as const) await repo.setHintSeen(name);
    expect(await repo.hintsSeen()).toEqual(['practice-lines', 'said-bubble', 'tile-patterns', 'tile-say', 'tile-continue', 'tile-challenge']);
  });
});

describe('the scene last chosen on 型をえらぶ (spec 163)', () => {
  test('is すべて (null) with no row, for an empty value and for a value that is not an id; a chosen scene is kept in one row and read back, and すべて is kept as an empty value (spec 163)', async () => {
    const db = await createTestDatabase();
    const repo = settingsRepository(db);
    expect(await repo.patternScene()).toBeNull();
    for (const value of ['', 'Chat', '1', 'chat!', ' chat']) {
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['patternScene', value]);
      expect(await repo.patternScene()).toBeNull();
    }
    await repo.setPatternScene('chat');
    expect(await repo.patternScene()).toBe('chat');
    await repo.setPatternScene('meeting');
    expect(await repo.patternScene()).toBe('meeting');
    expect(await stored(db)).toEqual([{ key: 'patternScene', value: 'meeting' }]);
    await repo.setPatternScene(null);
    expect(await repo.patternScene()).toBeNull();
    expect(await stored(db)).toEqual([{ key: 'patternScene', value: '' }]);
    await expect(repo.setPatternScene('Chat!')).rejects.toThrow();
    expect(await stored(db)).toEqual([{ key: 'patternScene', value: '' }]);
  });
});

describe('the scene of 今日の練習 (spec 176)', () => {
  test('is null with no row, for an empty value and for a value that is not an id; a chosen scene is kept in one row of its own, beside the scene of 型をえらぶ, and a value that is not an id is refused (spec 176)', async () => {
    const db = await createTestDatabase();
    const repo = settingsRepository(db);
    expect(await repo.pathScene()).toBeNull();
    for (const value of ['', 'Work', '1', 'work!', ' daily']) {
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['pathScene', value]);
      expect(await repo.pathScene()).toBeNull();
    }
    await repo.setPathScene('daily');
    expect(await repo.pathScene()).toBe('daily');
    await repo.setPatternScene('chat');
    await repo.setPathScene('work');
    expect(await repo.pathScene()).toBe('work');
    expect(await repo.patternScene()).toBe('chat');
    expect(await stored(db)).toEqual(
      expect.arrayContaining([
        { key: 'pathScene', value: 'work' },
        { key: 'patternScene', value: 'chat' },
      ]),
    );
    expect(await stored(db)).toHaveLength(2);
    for (const bad of ['', 'Work', 'work!']) await expect(repo.setPathScene(bad)).rejects.toThrow();
    expect(await repo.pathScene()).toBe('work');
    expect(await stored(db)).toHaveLength(2);
  });
});
