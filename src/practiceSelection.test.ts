import { selectPractice } from './practiceSelection';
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
