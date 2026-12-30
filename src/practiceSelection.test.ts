import { intervalDays, isDue } from './leafState';
import { CHUNK_SET } from './phraseSets/chunkSet';
import { PATTERN_PRACTICE_SIZE, selectPatterns, selectPractice, todayAmount } from './practiceSelection';
import { SCENES } from './scenes';
import type { Attempt, AttemptResult, Phrase } from './storage/types';

const phrase = (id: string, createdAt: string): Phrase => ({
  id,
  native: `native-${id}`,
  target: `target-${id}`,
  nativeLang: 'ja',
  targetLang: 'en',
  createdAt,
});

let attemptSeq = 0;
const attempt = (phraseId: string, result: AttemptResult, at: string): Attempt => ({
  id: `a${String(++attemptSeq).padStart(4, '0')}`,
  phraseId,
  result,
  at,
});

const ids = (ps: Phrase[]) => ps.map((p) => p.id);

// A distinct registration time per index, in local time like the app's own days.
const registered = (i: number) => new Date(2026, 0, 1, 0, i).toISOString();
const day = (d: number, h = 12) => new Date(2026, 2, d, h).toISOString();

test('at most ten', () => {
  for (const [count, expected] of [
    [3, 3],
    [10, 10],
    [25, 10],
  ]) {
    const phrases = Array.from({ length: count }, (_, i) => phrase(`p${String(i).padStart(2, '0')}`, registered(i)));
    const selected = ids(selectPractice(phrases, []));
    expect(selected).toHaveLength(expected);
    expect(new Set(selected).size).toBe(expected);
    const all = ids(phrases);
    if (count <= 10) expect([...selected].sort()).toEqual([...all].sort());
    else for (const id of selected) expect(all).toContain(id);
  }
});

test('never practiced, then missed, then turning, then turned', () => {
  const turned = phrase('turned', registered(0));
  const turning = phrase('turning', registered(1));
  const missed = phrase('missed', registered(2));
  const fresh = phrase('fresh', registered(3));
  const attempts = [
    attempt('turned', 'ok', day(1)),
    attempt('turned', 'ok', day(2)),
    attempt('turning', 'ok', day(2)),
    attempt('missed', 'ok', day(1)),
    attempt('missed', 'ng', day(2)),
  ];
  expect(ids(selectPractice([turned, turning, missed, fresh], attempts))).toEqual([
    'fresh',
    'missed',
    'turning',
    'turned',
  ]);
});

test('the oldest new phrase first', () => {
  const a = phrase('a', registered(5));
  const b = phrase('b', registered(1));
  const c = phrase('c', registered(3));
  expect(ids(selectPractice([a, b, c], []))).toEqual(['b', 'c', 'a']);
});

test('a turned phrase comes again after 3, 7, 14, then 30 days, by the days in its run', () => {
  expect([1, 2, 3, 4, 5, 9].map(intervalDays)).toEqual([3, 3, 7, 14, 30, 30]);
  const local = (d: number, h: number, m = 0) => new Date(2026, 2, d, h, m).toISOString();
  const res = (when: string) => ({ result: 'ok' as const, at: when });
  const twoDays = [res(local(1, 12)), res(local(2, 23))];
  expect(isDue(twoDays, new Date(2026, 2, 4, 23, 59))).toBe(false);
  expect(isDue(twoDays, new Date(2026, 2, 5, 0, 1))).toBe(true);
  const threeDays = [res(local(3, 12)), res(local(4, 12)), res(local(5, 12))];
  expect(isDue(threeDays, new Date(2026, 2, 11, 12))).toBe(false);
  expect(isDue(threeDays, new Date(2026, 2, 12, 12))).toBe(true);
  expect(isDue(threeDays)).toBe(true);
});

test('a turned phrase not due yet comes last, after the turned ones that are due', () => {
  const phrases = ['fresh', 'missed', 'turning', 'due', 'notdue'].map((id, i) => phrase(id, registered(i)));
  const attempts = [
    attempt('missed', 'ng', day(8)),
    attempt('turning', 'ok', day(9)),
    // due: run of 2 days ending on day 7, due on day 10
    attempt('due', 'ok', day(6)),
    attempt('due', 'ok', day(7)),
    // notdue: run of 3 days ending on day 4, due on day 11; practiced earlier than `due`
    attempt('notdue', 'ok', day(2)),
    attempt('notdue', 'ok', day(3)),
    attempt('notdue', 'ok', day(4)),
  ];
  const at10 = new Date(2026, 2, 10, 12);
  expect(ids(selectPractice(phrases, attempts, at10))).toEqual(['fresh', 'missed', 'turning', 'due', 'notdue']);
  // Both are due on day 12 and go by time; without `now` too.
  const at12 = new Date(2026, 2, 12, 12);
  const byTime = ['fresh', 'missed', 'turning', 'notdue', 'due'];
  expect(ids(selectPractice(phrases, attempts, at12))).toEqual(byTime);
  expect(ids(selectPractice(phrases, attempts))).toEqual(byTime);
  // Nine phrases practised after `notdue`: five turned (said on day 5 and 6, due on day 9) and four turning (said on day 9).
  const turned = Array.from({ length: 5 }, (_, i) => phrase(`t${i}`, registered(i + 10)));
  const turning = Array.from({ length: 4 }, (_, i) => phrase(`g${i}`, registered(i + 20)));
  const nineAttempts = [
    ...turned.flatMap((p) => [attempt(p.id, 'ok', day(5)), attempt(p.id, 'ok', day(6))]),
    ...turning.map((p) => attempt(p.id, 'ok', day(9))),
  ];
  const all = [phrases[4], ...turned, ...turning];
  const allAttempts = [...attempts.filter((a) => a.phraseId === 'notdue'), ...nineAttempts];
  const turnedIds = turned.map((p) => p.id);
  const turningIds = turning.map((p) => p.id);
  expect(ids(selectPractice(all, allAttempts, at10))).toEqual([...turningIds, ...turnedIds, 'notdue']);
  // Without `now` it goes by time: `notdue` was practised before the five.
  expect(ids(selectPractice(all, allAttempts))).toEqual([...turningIds, 'notdue', ...turnedIds]);
});

test('a turned phrase that was missed comes with the missed ones', () => {
  const turning = phrase('turning', registered(0));
  const back = phrase('back', registered(1));
  const missed = phrase('missed', registered(2));
  const attempts = [
    attempt('turning', 'ok', day(3)),
    attempt('back', 'ok', day(4)),
    attempt('back', 'ok', day(5)),
    attempt('back', 'ng', day(6)),
    attempt('missed', 'ng', day(7)),
  ];
  const all = [turning, back, missed];
  expect(ids(selectPractice(all, attempts))).toEqual(['back', 'missed', 'turning']);
});

test('the one practiced longest ago first', () => {
  const phrases = ['m1', 'm2', 'g1', 'g2', 'd1', 'd2'].map((id, i) => phrase(id, registered(i)));
  const attempts = [
    // missed: m2 was practiced earlier than m1
    attempt('m1', 'ng', day(10)),
    attempt('m2', 'ng', day(5)),
    // turning: g2 earlier than g1
    attempt('g1', 'ok', day(10)),
    attempt('g2', 'ok', day(5)),
    // turned: d2 earlier than d1
    attempt('d1', 'ok', day(9)),
    attempt('d1', 'ok', day(10)),
    attempt('d2', 'ok', day(3)),
    attempt('d2', 'ok', day(5)),
  ];
  expect(ids(selectPractice(phrases, attempts))).toEqual(['m2', 'm1', 'g2', 'g1', 'd2', 'd1']);
});

test('the cut falls inside a group', () => {
  const fresh = Array.from({ length: 8 }, (_, i) => phrase(`n${i}`, registered(i)));
  const missed = Array.from({ length: 5 }, (_, i) => phrase(`m${i}`, registered(10 + i)));
  const turned = Array.from({ length: 4 }, (_, i) => phrase(`t${i}`, registered(20 + i)));
  const attempts = [
    // m3 oldest, then m1, then the rest later
    attempt('m0', 'ng', day(20)),
    attempt('m1', 'ng', day(6)),
    attempt('m2', 'ng', day(15)),
    attempt('m3', 'ng', day(4)),
    attempt('m4', 'ng', day(25)),
    ...turned.flatMap((p) => [attempt(p.id, 'ok', day(1)), attempt(p.id, 'ok', day(2))]),
  ];
  const selection = selectPractice([...turned, ...missed, ...fresh], attempts);
  expect(ids(selection)).toEqual([...fresh.map((p) => p.id), 'm3', 'm1']);
});

test('the same inputs give the same selection', () => {
  jest.useFakeTimers();
  try {
    // Ties everywhere: same registration time, same practice time; the id decides.
    const phrases = ['e', 'b', 'a', 'd', 'c', 'f', 'g', 'h'].map((id) => phrase(id, registered(0)));
    const attempts = [
      attempt('f', 'ng', day(3)),
      attempt('g', 'ng', day(3)),
      attempt('h', 'ok', day(3)),
      attempt('d', 'ok', day(2)),
      attempt('d', 'ok', day(3)),
    ];
    jest.setSystemTime(new Date(2026, 3, 1));
    const first = ids(selectPractice(phrases, attempts));
    expect(first).toEqual(['a', 'b', 'c', 'e', 'f', 'g', 'h', 'd']);

    jest.setSystemTime(new Date(2027, 3, 1));
    expect(ids(selectPractice(phrases, attempts))).toEqual(first);

    const reversedPhrases = [...phrases].reverse();
    const reversedAttempts = [...attempts].reverse();
    expect(ids(selectPractice(reversedPhrases, reversedAttempts))).toEqual(first);

    // Written out: neither the given order nor its reverse.
    const phraseOrder = [3, 0, 6, 1, 7, 4, 2, 5].map((i) => phrases[i]);
    const attemptOrder = [2, 4, 0, 3, 1].map((i) => attempts[i]);
    expect(ids(phraseOrder)).not.toEqual(ids(phrases));
    expect(ids(phraseOrder)).not.toEqual(ids(reversedPhrases));
    expect(ids(selectPractice(phraseOrder, attemptOrder))).toEqual(first);

    const phraseOrder2 = [5, 2, 4, 7, 1, 6, 0, 3].map((i) => phrases[i]);
    expect(ids(selectPractice(phraseOrder2, attempts))).toEqual(first);
  } finally {
    jest.useRealTimers();
  }
});

// Spec 035: the patterns of a practice.
type Entry = { chunkId: string; phrase: Phrase };
const CHUNKS = CHUNK_SET.chunks;
const SHARED = new Date(2026, 5, 1).toISOString();
const entriesOf = (indexes: number[], createdAt = SHARED): Entry[] =>
  indexes.flatMap((c) =>
    CHUNKS[c].phrases.map((_, k) => ({ chunkId: CHUNKS[c].id, phrase: phrase(`${CHUNKS[c].id}-${k}`, createdAt) })),
  );
const chunkIds = (patterns: { chunkId: string }[]) => patterns.map((p) => p.chunkId);
const idOf = (c: number, k = 0) => `${CHUNKS[c].id}-${k}`;

test('the patterns of a practice', () => {
  expect(PATTERN_PRACTICE_SIZE).toBe(5);

  // A new database: 74 entries, no attempts, one shared createdAt.
  const all = entriesOf(CHUNKS.map((_, i) => i));
  expect(all).toHaveLength(74);
  const fresh = selectPatterns(all, []);
  expect(chunkIds(fresh)).toEqual(CHUNKS.slice(0, 5).map((c) => c.id));
  fresh.forEach((p, i) => {
    expect(p.pattern).toBe(CHUNKS[i].pattern);
    expect(p.gloss).toBe(CHUNKS[i].gloss);
    expect(ids(p.phrases)).toEqual([idOf(i, 0), idOf(i, 1)]);
  });
  expect(Object.keys(fresh[0]).sort()).toEqual(['chunkId', 'gloss', 'pattern', 'phrases']);

  // Seven patterns give five.
  expect(selectPatterns(entriesOf([0, 1, 2, 3, 4, 5, 6]), [])).toHaveLength(5);
  expect(selectPatterns(entriesOf([0, 1, 2]), [])).toHaveLength(3);

  // A pattern whose phrase was missed last comes before a pattern whose phrases are all turned.
  const turned = (c: number) => [
    attempt(idOf(c, 0), 'ok', day(1)),
    attempt(idOf(c, 0), 'ok', day(2)),
    attempt(idOf(c, 1), 'ok', day(1)),
    attempt(idOf(c, 1), 'ok', day(2)),
  ];
  const missedOne = [
    attempt(idOf(1, 0), 'ng', day(3)),
    attempt(idOf(1, 1), 'ok', day(1)),
    attempt(idOf(1, 1), 'ok', day(2)),
  ];
  expect(chunkIds(selectPatterns(entriesOf([0, 1]), [...turned(0), ...missedOne]))).toEqual([CHUNKS[1].id, CHUNKS[0].id]);

  // Of two patterns whose phrases were all missed, the earlier last attempt comes first, whatever the place in CHUNK_SET.
  const missed = (c: number, at: string) => [attempt(idOf(c, 0), 'ng', at), attempt(idOf(c, 1), 'ng', at)];
  expect(chunkIds(selectPatterns(entriesOf([2, 5]), [...missed(2, day(5)), ...missed(5, day(4))]))).toEqual([
    CHUNKS[5].id,
    CHUNKS[2].id,
  ]);
  // Within a group the earliest time of the pattern counts.
  const mixed = [attempt(idOf(2, 0), 'ng', day(9)), attempt(idOf(2, 1), 'ng', day(2))];
  expect(chunkIds(selectPatterns(entriesOf([2, 5]), [...mixed, ...missed(5, day(4))]))).toEqual([CHUNKS[2].id, CHUNKS[5].id]);

  // A pattern takes the smallest group of its phrases: one never practised puts it first.
  const half = [attempt(idOf(3, 0), 'ok', day(1)), attempt(idOf(3, 0), 'ok', day(2))];
  expect(chunkIds(selectPatterns(entriesOf([3, 4]), [...half, ...missed(4, day(1))]))).toEqual([CHUNKS[3].id, CHUNKS[4].id]);

  // Tied in group and time: the place in CHUNK_SET decides, not the order of the entries.
  const tied = entriesOf([7, 2, 5]);
  expect(chunkIds(selectPatterns(tied, []))).toEqual([CHUNKS[2].id, CHUNKS[5].id, CHUNKS[7].id]);

  // The phrases of a pattern follow the order of its entries.
  const reversed = entriesOf([0, 1]).map((e, i, list) => (i < 2 ? list[1 - i] : e));
  expect(reversed.slice(0, 2).map((e) => e.phrase.id)).toEqual([idOf(0, 1), idOf(0, 0)]);
  expect(ids(selectPatterns(reversed, [])[0].phrases)).toEqual([idOf(0, 1), idOf(0, 0)]);

  // A pattern with one phrase left is returned with that one phrase.
  const one = entriesOf([0, 1]).filter((e) => e.phrase.id !== idOf(0, 0));
  const left = selectPatterns(one, []);
  expect(chunkIds(left)).toEqual([CHUNKS[0].id, CHUNKS[1].id]);
  expect(ids(left[0].phrases)).toEqual([idOf(0, 1)]);

  // An entry whose chunkId is not in CHUNK_SET is left out.
  const unknown: Entry = { chunkId: 'no-such-chunk', phrase: phrase('stray', SHARED) };
  const withUnknown = selectPatterns([unknown, ...entriesOf([0, 1])], []);
  expect(chunkIds(withUnknown)).toEqual([CHUNKS[0].id, CHUNKS[1].id]);
  expect(withUnknown.flatMap((p) => ids(p.phrases))).not.toContain('stray');

  // Shuffling the entries across patterns (each pattern keeps its own order) gives the same result.
  const attempts = [...turned(0), ...missedOne, ...missed(3, day(4)), ...missed(4, day(6))];
  const base = entriesOf([0, 1, 2, 3, 4, 5, 6]);
  const expected = selectPatterns(base, attempts);
  const byPattern = [3, 6, 0, 5, 1, 4, 2].flatMap((c) => base.filter((e) => e.chunkId === CHUNKS[c].id));
  expect(byPattern.map((e) => e.chunkId)).not.toEqual(base.map((e) => e.chunkId));
  expect(selectPatterns(byPattern, [...attempts].reverse())).toEqual(expected);
});

// ---- Spec 061: the phrases of the 3-second challenge ----

const { selectChallenge } = require('./practiceSelection') as typeof import('./practiceSelection');

test('the phrases of the challenge', () => {
  const chunks = CHUNK_SET.chunks;
  const idOf = (c: number, i: number) => `c${c}-${i}`;
  const entriesFor = (cs: number[]) =>
    cs.flatMap((c) => [0, 1].map((i) => ({ chunkId: chunks[c].id, phrase: phrase(idOf(c, i), registered(c * 2 + i)) })));
  const turnedPhrase = (id: string) => [attempt(id, 'ok', day(1)), attempt(id, 'ok', day(2))];
  const summary = (list: ReturnType<typeof selectChallenge>) => list.map((x) => x.phrase.id);
  const seven = [0, 1, 2, 3, 4, 5, 6];

  // Chunk 2 (index 1) is turned in both phrases: it goes after the rest, and the first five chunks left are taken.
  const skipSecond = selectChallenge(entriesFor(seven), [...turnedPhrase(idOf(1, 0)), ...turnedPhrase(idOf(1, 1))]);
  expect(summary(skipSecond)).toEqual([idOf(0, 0), idOf(2, 0), idOf(3, 0), idOf(4, 0), idOf(5, 0)]);
  expect(skipSecond.map((x) => x.pattern)).toEqual([0, 2, 3, 4, 5].map((c) => chunks[c].pattern));

  // Chunk 1 with its first phrase turned and its second not gives the second.
  const second = selectChallenge(entriesFor(seven), turnedPhrase(idOf(0, 0)));
  expect(summary(second)).toEqual([idOf(0, 1), idOf(1, 0), idOf(2, 0), idOf(3, 0), idOf(4, 0)]);
  expect(second[0].pattern).toBe(chunks[0].pattern);

  // Everything turned: the order of the entries, one phrase per chunk.
  const all = seven.flatMap((c) => [0, 1].flatMap((i) => turnedPhrase(idOf(c, i))));
  const turnedAll = selectChallenge(entriesFor(seven), all);
  expect(summary(turnedAll)).toEqual([0, 1, 2, 3, 4].map((c) => idOf(c, 0)));
  expect(turnedAll.map((x) => x.pattern)).toEqual([0, 1, 2, 3, 4].map((c) => chunks[c].pattern));

  // Few chunks, few phrases; none, none.
  expect(summary(selectChallenge(entriesFor([0, 1]), []))).toEqual([idOf(0, 0), idOf(1, 0)]);
  expect(selectChallenge([], [])).toEqual([]);
});

// Spec 064: pattern practice of a scene.
test('pattern practice of a scene', () => {
  const all = entriesOf(CHUNKS.map((_, i) => i));
  const chat = SCENES.find((s) => s.id === 'chat')!;
  const progress = SCENES.find((s) => s.id === 'progress')!;

  const inChat = selectPatterns(all, [], chat.chunkIds);
  expect(chunkIds(inChat)).toEqual(['came-across', 'recently-ive-been', 'looking-forward-to', 'feel-like', 'how-was']);
  expect(inChat.every((p) => p.phrases.length === 2)).toBe(true);

  const inProgress = selectPatterns(all, [], progress.chunkIds);
  expect(chunkIds(inProgress)).toEqual(['about-to', 'still-working-on', 'figuring-out-how-to', 'planning-to', 'still-looking-for']);

  // Without chunkIds nothing changes.
  expect(chunkIds(selectPatterns(all, []))).toEqual(CHUNKS.slice(0, 5).map((c) => c.id));

  // The order inside a scene follows the usual ranking: a pattern with every phrase turned goes last.
  const at = CHUNKS.findIndex((c) => c.id === 'came-across');
  const turned = [0, 1].flatMap((k) => [attempt(idOf(at, k), 'ok', day(1)), attempt(idOf(at, k), 'ok', day(2))]);
  expect(chunkIds(selectPatterns(all, turned, chat.chunkIds))).toEqual(['recently-ive-been', 'looking-forward-to', 'feel-like', 'how-was', 'came-across']);
});

// ---- Spec 099: the questions of 続きを言う ----

describe('the questions of 続きを言う', () => {
  const { selectContinue, CONTINUE_SIZE } = require('./practiceSelection') as typeof import('./practiceSelection');
  const { firstOf } = require('./todayPattern') as typeof import('./todayPattern');
  const allEntries = () => CHUNK_SET.chunks.map((c, i) => ({ chunkId: c.id, phrase: phrase(`k${i}`, registered(i)) }));
  const chunkOf = (id: string) => CHUNK_SET.chunks.find((c) => c.id === id)!;
  // A small deterministic generator, so that a test can give the same numbers twice.
  const seeded = (seed: number) => {
    let s = seed;
    return () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  };

  test('ten chunks of those on, each once, with the first words of the chunk and its two sentences as they are', () => {
    expect(CONTINUE_SIZE).toBe(10);
    const items = selectContinue(allEntries(), seeded(1));
    expect(items).toHaveLength(10);
    expect(new Set(items.map((i) => i.chunkId)).size).toBe(10);
    for (const item of items) {
      const chunk = chunkOf(item.chunkId);
      expect(item.opening).toBe(firstOf(chunk.pattern));
      expect(item.examples).toEqual(chunk.phrases.map((p) => p.target));
      expect(item.examples).toHaveLength(2);
    }
    const one = selectContinue(allEntries().filter((e) => e.chunkId === 'about-to'), seeded(1));
    expect(one).toEqual([
      // Spec 206: with the extension of the pattern as its model.
      { chunkId: 'about-to', opening: "I'm about to...", examples: ["I'm about to make a call.", "I'm about to join a meeting."], model: "I'm about to join a meeting with the client." },
    ]);
  });

  test('a pattern that starts with ~ is left out, as it has no English to start from', () => {
    const starting = CHUNK_SET.chunks.filter((c) => c.pattern.trim().startsWith('~')).map((c) => c.id);
    expect(starting).toEqual(['turned-out-to-be']);
    // Over many orders, and with only the chunks that are left, it is never given.
    for (let seed = 1; seed <= 30; seed++) {
      expect(selectContinue(allEntries(), seeded(seed)).map((i) => i.chunkId)).not.toContain('turned-out-to-be');
    }
    const rest = allEntries().filter((e) => e.chunkId !== 'turned-out-to-be');
    expect(selectContinue(allEntries().filter((e) => e.chunkId === 'turned-out-to-be'), seeded(1))).toEqual([]);
    expect(selectContinue(rest, seeded(1)).every((i) => !i.opening.startsWith('~'))).toBe(true);
  });

  test('only chunks with a phrase on; fewer than ten gives fewer; none gives none', () => {
    const [a, b, c] = CHUNK_SET.chunks;
    const three = [a, b, c].map((chunk, i) => ({ chunkId: chunk.id, phrase: phrase(`t${i}`, registered(i)) }));
    const duplicated = [...three, { chunkId: a.id, phrase: phrase('again', registered(9)) }, { chunkId: 'unknown-id', phrase: phrase('x', registered(8)) }];
    const items = selectContinue(duplicated, seeded(2));
    expect(items.map((i) => i.chunkId).sort()).toEqual([a.id, b.id, c.id].sort());
    expect(selectContinue([], seeded(2))).toEqual([]);
    expect(selectContinue([{ chunkId: 'unknown-id', phrase: phrase('x', registered(0)) }], seeded(2))).toEqual([]);
  });

  test('the order is random: it follows the random numbers it is given', () => {
    const ids = (random: () => number) => selectContinue(allEntries(), random).map((i) => i.chunkId);
    expect(ids(seeded(7))).toEqual(ids(seeded(7)));
    const orders = new Set([1, 2, 3, 4, 5, 6].map((seed) => ids(seeded(seed)).join(',')));
    expect(orders.size).toBeGreaterThan(1);
    expect(ids(() => 0)).not.toEqual(ids(() => 0.999999));
    const random = jest.fn(() => 0.5);
    selectContinue(allEntries(), random);
    expect(random).toHaveBeenCalled();
    // Without a random function Math.random is used.
    const spy = jest.spyOn(Math, 'random');
    selectContinue(allEntries());
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});

// ---- Spec 101: the questions of 場面で言う ----

describe('the questions of 場面で言う', () => {
  const { selectSceneSay, SCENE_SAY_SIZE } = require('./practiceSelection') as typeof import('./practiceSelection');
  const { SCENE_QUESTIONS } = require('./sceneQuestions') as typeof import('./sceneQuestions');
  const allEntries = () => CHUNK_SET.chunks.map((c, i) => ({ chunkId: c.id, phrase: phrase(`s${i}`, registered(i)) }));
  const only = (...chunkIds: string[]) => allEntries().filter((e) => chunkIds.includes(e.chunkId));
  const chunkOf = (id: string) => CHUNK_SET.chunks.find((c) => c.id === id)!;
  const seeded = (seed: number) => {
    let s = seed;
    return () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  };

  test('ten questions of those with a chunk on, each once, with two sentences of its chunks as they are', () => {
    expect(SCENE_SAY_SIZE).toBe(10);
    const items = selectSceneSay(allEntries(), seeded(1));
    expect(items).toHaveLength(10);
    expect(new Set(items.map((i) => i.question)).size).toBe(10);
    for (const item of items) {
      const q = SCENE_QUESTIONS.find((x) => x.question === item.question)!;
      expect(q).toBeDefined();
      expect(item.sceneId).toBe(q.sceneId);
      // All chunks are on, so the first two chunks of the question give their first sentences.
      expect(item.examples).toEqual(
        q.chunkIds.length === 1 ? chunkOf(q.chunkIds[0]).phrases.map((p) => p.target) : q.chunkIds.slice(0, 2).map((id) => chunkOf(id).phrases[0].target),
      );
      expect(item.examples).toHaveLength(2);
    }
    expect(selectSceneSay(only('about-to'), seeded(1))).toEqual([
      { sceneId: 'progress', question: 'Are you free now?', examples: ["I'm about to make a call.", "I'm about to join a meeting."] },
    ]);
  });

  test('only questions with a chunk on; fewer than ten gives fewer; none gives none', () => {
    // 'Do you have any questions?' has let-me-confirm, what-do-you-mean-by, say-again; with the second and third on,
    // those two give their first sentences, and the duplicate and the unknown id change nothing.
    const entries = [
      ...only('what-do-you-mean-by', 'say-again', 'walk-you-through'),
      { chunkId: 'say-again', phrase: phrase('again', registered(9)) },
      { chunkId: 'unknown-id', phrase: phrase('x', registered(8)) },
    ];
    const items = selectSceneSay(entries, seeded(2));
    expect(items.map((i) => i.question).sort()).toEqual(['Can you show us how it works?', 'Do you have any questions?']);
    const questions = items.find((i) => i.question === 'Do you have any questions?')!;
    expect(questions.examples).toEqual([chunkOf('what-do-you-mean-by').phrases[0].target, chunkOf('say-again').phrases[0].target]);
    const walk = items.find((i) => i.question === 'Can you show us how it works?')!;
    expect(walk.examples).toEqual(chunkOf('walk-you-through').phrases.map((p) => p.target));
    expect(selectSceneSay([], seeded(2))).toEqual([]);
    expect(selectSceneSay([{ chunkId: 'unknown-id', phrase: phrase('x', registered(0)) }], seeded(2))).toEqual([]);
  });

  test('the order is random: it follows the random numbers it is given', () => {
    const order = (random: () => number) => selectSceneSay(allEntries(), random).map((i) => i.question);
    expect(order(seeded(7))).toEqual(order(seeded(7)));
    const orders = new Set([1, 2, 3, 4, 5, 6].map((seed) => order(seeded(seed)).join('|')));
    expect(orders.size).toBeGreaterThan(1);
    expect(order(() => 0)).not.toEqual(order(() => 0.999999));
    const random = jest.fn(() => 0.5);
    selectSceneSay(allEntries(), random);
    expect(random).toHaveBeenCalled();
    // Without a random function Math.random is used.
    const spy = jest.spyOn(Math, 'random');
    selectSceneSay(allEntries());
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});

// ---- R-33: today's amount ----

describe("today's amount (R-33)", () => {
  const pad = (i: number) => String(i).padStart(2, '0');
  // `count` phrases missed on 1 March, in the order of their ids, and `fresh` phrases never tried.
  const missedAndNew = (count: number, fresh: number) => {
    const missed = Array.from({ length: count }, (_, i) => phrase(`m${pad(i)}`, registered(i)));
    const news = Array.from({ length: fresh }, (_, i) => phrase(`n${pad(i)}`, registered(30 + i)));
    const attempts = missed.map((p, i) => attempt(p.id, 'ng', new Date(2026, 2, 1, 9, i).toISOString()));
    return { phrases: [...news, ...missed], attempts };
  };

  test('at most 20 phrases due and at most 5 new, in the order of 練習する: the new first, then the due', () => {
    const { phrases, attempts } = missedAndNew(23, 7);
    const amount = todayAmount(phrases, attempts, new Date(2026, 2, 2, 8));
    expect(ids(amount.phrases)).toEqual([...Array.from({ length: 5 }, (_, i) => `n${pad(i)}`), ...Array.from({ length: 20 }, (_, i) => `m${pad(i)}`)]);
    expect(ids(amount.left)).toEqual(ids(amount.phrases));
    // Fewer than the caps gives them all; none gives none.
    const few = missedAndNew(2, 1);
    expect(ids(todayAmount(few.phrases, few.attempts, new Date(2026, 2, 2, 8)).phrases)).toEqual(['n00', 'm00', 'm01']);
    expect(todayAmount([], [], new Date(2026, 2, 2, 8))).toEqual({ phrases: [], left: [] });
  });

  test("the sentences of today's pattern come first and are counted inside the 25 (spec 125)", () => {
    const { phrases, attempts } = missedAndNew(23, 7);
    const now = new Date(2026, 2, 2, 8);
    // Two new phrases lead: the other new phrases still number at most 5, and the whole is cut to 25.
    const amount = todayAmount(phrases, attempts, now, ['n05', 'n06']);
    expect(amount.phrases).toHaveLength(25);
    expect(ids(amount.phrases)).toEqual([
      'n05',
      'n06',
      ...Array.from({ length: 5 }, (_, i) => `n${pad(i)}`),
      ...Array.from({ length: 18 }, (_, i) => `m${pad(i)}`),
    ]);
    // A lead already in the amount is not counted twice.
    const twice = todayAmount(phrases, attempts, now, ['m00']);
    expect(ids(twice.phrases).filter((id) => id === 'm00')).toHaveLength(1);
    expect(ids(twice.phrases)[0]).toBe('m00');
    expect(twice.phrases).toHaveLength(25);
    // A lead that is not among the phrases (off, or no Japanese yet) is left out.
    expect(todayAmount(phrases, attempts, now, ['missing'])).toEqual(todayAmount(phrases, attempts, now));
  });

  test('due is missed, turning, and turned and due; a turned phrase not due is not in it', () => {
    const turnedDue = phrase('turned-due', registered(0));
    const turnedNotDue = phrase('turned-not-due', registered(1));
    const turning = phrase('turning', registered(2));
    const missed = phrase('missed', registered(3));
    const attempts = [
      // Said on 1 and 2 March: due on the 5th.
      attempt('turned-due', 'ok', day(1)),
      attempt('turned-due', 'ok', day(2)),
      // Said on 3 and 4 March: due on the 7th.
      attempt('turned-not-due', 'ok', day(3)),
      attempt('turned-not-due', 'ok', day(4)),
      attempt('turning', 'ok', day(4)),
      attempt('missed', 'ng', day(4)),
    ];
    const phrases = [turnedDue, turnedNotDue, turning, missed];
    expect(ids(todayAmount(phrases, attempts, new Date(2026, 2, 5, 8)).phrases)).toEqual(['missed', 'turning', 'turned-due']);
    expect(ids(todayAmount(phrases, attempts, new Date(2026, 2, 7, 8)).phrases)).toEqual(['missed', 'turning', 'turned-due', 'turned-not-due']);
  });

  test('a phrase is done with any try today, 言えた or not, and the amount does not change or grow while practising', () => {
    const { phrases, attempts } = missedAndNew(3, 7);
    const now = new Date(2026, 2, 2, 20);
    const first = todayAmount(phrases, attempts, now);
    expect(ids(first.phrases)).toEqual(['n00', 'n01', 'n02', 'n03', 'n04', 'm00', 'm01', 'm02']);
    // Today: a new phrase said, a due phrase missed again, and a new phrase outside the amount tried.
    const today = [
      attempt('n00', 'ok', new Date(2026, 2, 2, 0, 0).toISOString()),
      attempt('m01', 'ng', new Date(2026, 2, 2, 9).toISOString()),
      attempt('n06', 'ok', new Date(2026, 2, 2, 9, 5).toISOString()),
    ];
    const after = todayAmount(phrases, [...attempts, ...today], now);
    expect(ids(after.phrases)).toEqual(ids(first.phrases));
    expect(ids(after.left)).toEqual(['n01', 'n02', 'n03', 'n04', 'm00', 'm02']);
    // Every phrase of the amount tried: nothing left, and the amount is still the same eight.
    const all = first.phrases.map((p) => attempt(p.id, 'ok', new Date(2026, 2, 2, 10).toISOString()));
    const done = todayAmount(phrases, [...attempts, ...all], now);
    expect(ids(done.phrases)).toEqual(ids(first.phrases));
    expect(done.left).toEqual([]);
  });

  test('the due phrases over 20 come the next day, before those that became due later', () => {
    const { phrases, attempts } = missedAndNew(23, 0);
    const day2 = todayAmount(phrases, attempts, new Date(2026, 2, 2, 8));
    expect(ids(day2.phrases).slice(-1)).toEqual(['m19']);
    // On 2 March the twenty are said; m20, m21 and m22 were not tried.
    const said = day2.phrases.map((p, i) => attempt(p.id, 'ok', new Date(2026, 2, 2, 10, i).toISOString()));
    const day3 = todayAmount(phrases, [...attempts, ...said], new Date(2026, 2, 3, 8));
    // The three left over come first: they were practised longest ago.
    expect(ids(day3.phrases).slice(0, 3)).toEqual(['m20', 'm21', 'm22']);
    expect(day3.phrases).toHaveLength(20);
    expect(ids(day3.left)).toEqual(ids(day3.phrases));
  });

  test('the day ends at local midnight: 23:59 is still today, 0:00 is the next day with a new amount', () => {
    const { phrases, attempts } = missedAndNew(0, 7);
    const tries = ['n00', 'n01', 'n02', 'n03', 'n04'].map((id) => attempt(id, 'ok', new Date(2026, 2, 2, 23, 59).toISOString()));
    const late = todayAmount(phrases, [...attempts, ...tries], new Date(2026, 2, 2, 23, 59, 30));
    expect(late.left).toEqual([]);
    const next = todayAmount(phrases, [...attempts, ...tries], new Date(2026, 2, 3, 0, 0));
    // The five said yesterday are turning, so due; the two never tried are new.
    expect(ids(next.phrases)).toEqual(['n05', 'n06', 'n00', 'n01', 'n02', 'n03', 'n04']);
    expect(ids(next.left)).toEqual(ids(next.phrases));
  });

  test('練習する puts the phrases left of the amount first and fills the round in the order of spec 083', () => {
    const { phrases, attempts } = missedAndNew(3, 12);
    const now = new Date(2026, 2, 2, 8);
    // Without the amount: the new phrases first, as spec 083 has it.
    expect(ids(selectPractice(phrases, attempts, now))).toEqual(Array.from({ length: 10 }, (_, i) => `n${pad(i)}`));
    const left = ids(todayAmount(phrases, attempts, now).left);
    expect(ids(selectPractice(phrases, attempts, now, left))).toEqual(['n00', 'n01', 'n02', 'n03', 'n04', 'm00', 'm01', 'm02', 'n05', 'n06']);
    // The ids given keep the order of rank among themselves, whatever their own order.
    expect(ids(selectPractice(phrases, attempts, now, [...left].reverse()))).toEqual(ids(selectPractice(phrases, attempts, now, left)));
  });
});
