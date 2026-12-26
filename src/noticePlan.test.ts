import { NOTICE_DAYS, noticeTimeLabel, planNotices } from './noticePlan';
import { CHUNK_SET } from './phraseSets/chunkSet';
import type { Attempt, Phrase } from './storage/types';
import { todayPattern } from './todayPattern';

const phrase = (id: string): Phrase => ({
  id,
  native: `native-${id}`,
  target: `target-${id}`,
  nativeLang: 'ja',
  targetLang: 'en',
  createdAt: '2026-01-01T00:00:00.000Z',
});
const entries = CHUNK_SET.chunks.flatMap((c) => [0, 1].map((i) => ({ chunkId: c.id, phrase: phrase(`${c.id}-${i}`) })));
const attempt = (at: Date, phraseId = entries[0].phrase.id): Attempt => ({ id: `a-${at.getTime()}`, phraseId, result: 'ng', at: at.toISOString() });

test('the time label', () => {
  expect(noticeTimeLabel(480)).toBe('8:00');
  expect(noticeTimeLabel(0)).toBe('0:00');
  expect(noticeTimeLabel(570)).toBe('9:30');
  expect(noticeTimeLabel(1410)).toBe('23:30');
});

test('a week of notices at the chosen time, each the English chunk of 今日のひとこと目 of that day', () => {
  const now = new Date(2026, 6, 1, 6);
  const notices = planNotices({ entries, attempts: [], now, minutes: 8 * 60 + 30 });
  expect(NOTICE_DAYS).toBe(7);
  expect(notices.map((n) => n.at)).toEqual([0, 1, 2, 3, 4, 5, 6].map((d) => new Date(2026, 6, 1 + d, 8, 30)));
  for (const n of notices) {
    const today = todayPattern({ entries, attempts: [], now: n.at })!;
    expect(n).toEqual({ at: n.at, chunkId: today.chunkId, body: today.pattern });
  }
  expect(notices[0].body).toBe("I'm looking forward to ~");
  // The days differ: the chunk moves day by day as on the card.
  expect(new Set(notices.map((n) => n.chunkId)).size).toBe(7);
});

test('a time already past today is left out', () => {
  const notices = planNotices({ entries, attempts: [], now: new Date(2026, 6, 1, 8), minutes: 8 * 60 });
  expect(notices[0].at).toEqual(new Date(2026, 6, 2, 8));
  expect(notices).toHaveLength(6);
});

test('a day with any saved attempt has no notice; the next day has one', () => {
  const now = new Date(2026, 6, 1, 6);
  // Said or not, early today.
  const notices = planNotices({ entries, attempts: [attempt(new Date(2026, 6, 1, 0, 5))], now, minutes: 8 * 60 });
  expect(notices.map((n) => n.at)).toEqual([1, 2, 3, 4, 5, 6].map((d) => new Date(2026, 6, 1 + d, 8)));
  // Yesterday's practice does not count.
  const yesterday = planNotices({ entries, attempts: [attempt(new Date(2026, 5, 30, 23, 55))], now, minutes: 8 * 60 });
  expect(yesterday[0].at).toEqual(new Date(2026, 6, 1, 8));
});

test('no chunk phrase on the device: nothing is planned', () => {
  expect(planNotices({ entries: [], attempts: [], now: new Date(2026, 6, 1, 6), minutes: 8 * 60 })).toEqual([]);
});
