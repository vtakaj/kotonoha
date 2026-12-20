import { CHUNK_SET } from './phraseSets/chunkSet';
import type { Attempt, Phrase } from './storage/types';
import { firstOf, todayPattern } from './todayPattern';

const phrase = (id: string): Phrase => ({
  id,
  native: `native-${id}`,
  target: `target-${id}`,
  nativeLang: 'ja',
  targetLang: 'en',
  createdAt: '2026-01-01T00:00:00.000Z',
});

const entriesOf = (chunkCount: number) =>
  CHUNK_SET.chunks.slice(0, chunkCount).flatMap((c) => [0, 1].map((i) => ({ chunkId: c.id, phrase: phrase(`${c.id}-${i}`) })));

let seq = 0;
const said = (phraseId: string, day: number): Attempt => ({
  id: `a${String(++seq).padStart(4, '0')}`,
  phraseId,
  result: 'ok',
  at: new Date(2026, 2, day, 12).toISOString(),
});
// Said on two days: the leaf is turned.
const turnedAttempts = (phraseIds: string[]) => phraseIds.flatMap((id) => [said(id, 3), said(id, 4)]);

// The local day `offset` days after the first day from 1 March 2026 whose number mod `modulus` is 0.
function dayWith(modulus: number, offset: number, hour = 12, minute = 0) {
  for (let i = 0; i < modulus; i++) {
    const date = new Date(2026, 2, 1 + i);
    const n = Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
    if (n % modulus === 0) return new Date(2026, 2, 1 + i + offset, hour, minute);
  }
  throw new Error('no day');
}

test('the first words of a pattern', () => {
  expect(firstOf("I'm about to ~")).toBe("I'm about to...");
  expect(firstOf("Once we know ~, I'll ~")).toBe('Once we know...');
  expect(firstOf('~ turned out to be ~')).toBe('~ turned out to be...');
  expect(firstOf('Please ~ more slowly')).toBe('Please...');
  expect(firstOf("Ideally, we'd ~")).toBe("Ideally, we'd...");
  expect(firstOf("I'm waiting for ~")).toBe("I'm waiting for...");
});

test('one pattern a day, in the order of the set', () => {
  const entries = entriesOf(3);
  const chunkOn = (now: Date) => todayPattern({ entries, attempts: [], now })?.chunkId;
  const ids = CHUNK_SET.chunks.slice(0, 3).map((c) => c.id);
  expect([0, 1, 2].map((o) => chunkOn(dayWith(3, o)))).toEqual(ids);
  expect(chunkOn(dayWith(3, 1, 0, 0))).toBe(ids[1]);
  expect(chunkOn(dayWith(3, 1, 23, 59))).toBe(ids[1]);
  expect(chunkOn(dayWith(3, 2, 0, 0))).toBe(ids[2]);
  expect(chunkOn(dayWith(3, 1, 23, 59))).not.toBe(chunkOn(dayWith(3, 2, 0, 0)));
});

test('the patterns not yet said come first', () => {
  const entries = entriesOf(3);
  const ids = CHUNK_SET.chunks.slice(0, 3).map((c) => c.id);
  const first = entries.filter((e) => e.chunkId === ids[0]).map((e) => e.phrase.id);
  const attempts = turnedAttempts(first);
  const chunkOn = (now: Date, list: Attempt[]) => todayPattern({ entries, attempts: list, now })?.chunkId;
  expect([0, 1].map((o) => chunkOn(dayWith(2, o), attempts))).toEqual([ids[1], ids[2]]);
  const four = [0, 1, 2, 3].map((o) => chunkOn(dayWith(2, o), attempts));
  expect(four).not.toContain(ids[0]);

  const all = turnedAttempts(entries.map((e) => e.phrase.id));
  expect([0, 1, 2].map((o) => chunkOn(dayWith(3, o), all))).toEqual(ids);

  // One phrase of a chunk not turned is enough to keep the chunk in the pool.
  const half = turnedAttempts([first[0]]);
  expect([0, 1, 2].map((o) => chunkOn(dayWith(3, o), half))).toEqual(ids);
});

test('nothing without the chunk set, and what a pattern carries', () => {
  expect(todayPattern({ entries: [], attempts: [], now: new Date(2026, 2, 1) })).toBeUndefined();
  // Entries of the second chunk only, and one phrase of it only.
  const second = CHUNK_SET.chunks[1];
  const entries = [{ chunkId: second.id, phrase: phrase('only') }];
  const got = todayPattern({ entries, attempts: [], now: new Date(2026, 2, 1) });
  expect(got).toEqual({
    chunkId: second.id,
    pattern: second.pattern,
    gloss: second.gloss,
    first: "I'm still working on...",
    example: second.phrases[0].native,
    phrases: [phrase('only')],
  });
  // Entries of two chunks: only the chosen chunk's phrases, in the order of the entries.
  const mixed = [
    { chunkId: CHUNK_SET.chunks[0].id, phrase: phrase('x') },
    { chunkId: second.id, phrase: phrase('b') },
    { chunkId: second.id, phrase: phrase('a') },
  ];
  const day = dayWith(2, 1);
  const chosen = todayPattern({ entries: mixed, attempts: [], now: day })!;
  expect(chosen.chunkId).toBe(second.id);
  expect(chosen.phrases.map((p) => p.id)).toEqual(['b', 'a']);
});
