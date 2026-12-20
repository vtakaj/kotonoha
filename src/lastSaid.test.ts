import { lastSaid } from './lastSaid';

const A = { id: 'a', target: 'Phrase A' };
const B = { id: 'b', target: 'Phrase B' };
const C = { id: 'c', target: 'Phrase C' };
let n = 0;
const attempt = (phraseId: string, result: 'ok' | 'ng', at: Date) => ({ id: `t${n++}`, phraseId, result, at: at.toISOString() });
const day = (d: number, h = 12, m = 0) => new Date(2026, 6, d, h, m);

test('nothing until something was said', () => {
  expect(lastSaid({ phrases: [A, B], attempts: [], now: day(5) })).toBeUndefined();
  expect(lastSaid({ phrases: [A, B], attempts: [attempt('a', 'ng', day(4)), attempt('b', 'ng', day(5))], now: day(5) })).toBeUndefined();
  // An ok attempt of a phrase that is not in the list does not count either.
  expect(lastSaid({ phrases: [A], attempts: [attempt('b', 'ok', day(4))], now: day(5) })).toBeUndefined();
});

test('the phrase said last', () => {
  const a1 = attempt('a', 'ok', day(1, 10));
  const b1 = attempt('b', 'ok', day(2, 9));
  const aNg = attempt('a', 'ng', day(2, 20));
  const result = lastSaid({ phrases: [A, B], attempts: [a1, b1, aNg], now: day(3) });
  expect(result?.phrase).toEqual(B);
  expect(result?.at).toBe(b1.at);

  // An ok attempt of a phrase that is not in `phrases`, later still, does not win.
  const other = attempt('c', 'ok', day(2, 23));
  expect(lastSaid({ phrases: [A, B], attempts: [a1, b1, aNg, other], now: day(3) })?.phrase).toEqual(B);
  expect(lastSaid({ phrases: [A, B, C], attempts: [a1, b1, aNg, other], now: day(3) })?.phrase).toEqual(C);

  // The order of the list does not matter: the latest `at` wins.
  expect(lastSaid({ phrases: [A, B], attempts: [b1, a1], now: day(3) })?.phrase).toEqual(B);

  // The same `at`: the one later in `attempts` wins.
  const x = attempt('a', 'ok', day(2, 9));
  const y = attempt('b', 'ok', day(2, 9));
  expect(lastSaid({ phrases: [A, B], attempts: [x, y], now: day(3) })?.phrase).toEqual(B);
  expect(lastSaid({ phrases: [A, B], attempts: [y, x], now: day(3) })?.phrase).toEqual(A);
});

test('the label by the day', () => {
  const said = [attempt('a', 'ok', day(10, 9, 30))];
  const label = (now: Date) => lastSaid({ phrases: [A], attempts: said, now })?.label;
  expect(label(day(10, 9, 30))).toBe('今日言えた');
  expect(label(day(10, 23, 59))).toBe('今日言えた');
  expect(label(day(11, 0, 0))).toBe('昨日言えた');
  expect(label(day(11, 23, 59))).toBe('昨日言えた');
  expect(label(day(12, 0, 0))).toBe('2日前に言えた');
  expect(label(day(13, 8))).toBe('3日前に言えた');
  // Across a month end the days are still counted by the calendar.
  expect(lastSaid({ phrases: [A], attempts: [attempt('a', 'ok', new Date(2026, 5, 29, 23))], now: new Date(2026, 6, 2, 1) })?.label).toBe('3日前に言えた');
});
