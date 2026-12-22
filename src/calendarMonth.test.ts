import { dayOf, firstMonthOf, monthIndex, monthOf } from './calendarMonth';

type Result = 'ok' | 'ng';
// Months from 1, local time.
const at = (m: number, d: number, h = 12, min = 0, y = 2026) => new Date(y, m - 1, d, h, min).toISOString();
const attempt = (phraseId: string, result: Result, when: string) => ({ phraseId, result, at: when });
// Wednesday 15 July 2026, noon.
const NOW = new Date(2026, 6, 15, 12);
const JULY = monthIndex(NOW);

test('a month is one number, one more for the month after, across the year too', () => {
  expect(monthIndex(new Date(2026, 6, 15))).toBe(2026 * 12 + 6);
  expect(monthIndex(new Date(2026, 0, 1))).toBe(2026 * 12);
  expect(monthIndex(new Date(2026, 11, 31, 23, 59))).toBe(2026 * 12 + 11);
  expect(monthIndex(new Date(2027, 0, 1))).toBe(monthIndex(new Date(2026, 11, 1)) + 1);
  expect(monthIndex(new Date(2026, 7, 1))).toBe(monthIndex(new Date(2026, 6, 31)) + 1);
});

test('the weeks of a month start on Monday, with blanks for the days of other months', () => {
  const shape = (index: number) =>
    monthOf({ attempts: [], index, now: NOW }).weeks.map((w) => w.map((d) => (d ? d.number : null)));

  // July 2026 starts on Wednesday and ends on Friday.
  const july = monthOf({ attempts: [], index: JULY, now: NOW });
  expect(july.year).toBe(2026);
  expect(july.month).toBe(7);
  expect(july.weeks).toHaveLength(5);
  for (const w of july.weeks) expect(w).toHaveLength(7);
  expect(shape(JULY)[0]).toEqual([null, null, 1, 2, 3, 4, 5]);
  expect(shape(JULY)[4]).toEqual([27, 28, 29, 30, 31, null, null]);
  expect(july.weeks.flat().filter((d) => d).length).toBe(31);

  // February 2027 starts on Monday and has 28 days: four full rows.
  const feb = shape(monthIndex(new Date(2027, 1, 1)));
  expect(feb).toHaveLength(4);
  expect(feb.flat().every((n) => n !== null)).toBe(true);
  expect(feb[0][0]).toBe(1);
  expect(feb[3][6]).toBe(28);

  // November 2026 starts on Sunday: six blanks, then six rows.
  const nov = shape(monthIndex(new Date(2026, 10, 1)));
  expect(nov).toHaveLength(6);
  expect(nov[0]).toEqual([null, null, null, null, null, null, 1]);
  expect(nov[5]).toEqual([30, null, null, null, null, null, null]);
});

test('the days of a month: tries, today and the days to come', () => {
  const attempts = [
    attempt('a', 'ok', at(7, 3, 0, 0)),
    attempt('a', 'ng', at(7, 3, 23, 59)),
    attempt('a', 'ok', at(6, 30, 23, 59)),
    attempt('a', 'ok', at(8, 1, 0, 0)),
    attempt('b', 'ng', at(7, 15, 9)),
  ];
  const days = monthOf({ attempts, index: JULY, now: NOW }).weeks.flat().filter((d) => d !== null);
  const day = (n: number) => days.find((d) => d!.number === n)!;
  expect(days).toHaveLength(31);
  expect(day(3).tries).toBe(2);
  expect(day(3).date).toBe('2026-07-03');
  expect(day(1).tries).toBe(0);
  expect(day(31).tries).toBe(0);
  expect(day(15).tries).toBe(1);
  expect(days.filter((d) => d!.today).map((d) => d!.number)).toEqual([15]);
  expect(days.filter((d) => d!.future).map((d) => d!.number)).toEqual(Array.from({ length: 16 }, (_, i) => 16 + i));
  expect(day(15).future).toBe(false);
});

test('the totals of a month: every try', () => {
  const attempts = [
    // a is said on two days of July, b is said then missed, c is only missed.
    attempt('a', 'ok', at(7, 2)),
    attempt('a', 'ok', at(7, 9)),
    attempt('a', 'ng', at(7, 10)),
    attempt('b', 'ok', at(7, 15, 9)),
    attempt('b', 'ng', at(7, 15, 10)),
    attempt('c', 'ng', at(7, 15, 11)),
    // June, and July of the year before.
    attempt('a', 'ok', at(6, 30)),
    attempt('d', 'ok', at(6, 12)),
    attempt('e', 'ok', at(7, 15, 12, 0, 2025)),
  ];
  const july = monthOf({ attempts, index: JULY, now: NOW });
  expect(july.tries).toBe(6);

  const june = monthOf({ attempts, index: JULY - 1, now: NOW });
  expect(june.tries).toBe(2);
  const days = june.weeks.flat().filter((d) => d !== null);
  expect(days).toHaveLength(30);
  expect(days.some((d) => d!.today)).toBe(false);
  expect(days.some((d) => d!.future)).toBe(false);

  const last = monthOf({ attempts, index: JULY - 12, now: NOW });
  expect(last.tries).toBe(1);
  const empty = monthOf({ attempts: [], index: JULY, now: NOW });
  expect(empty.tries).toBe(0);
  // R-30 (#458): what was said is not counted for the calendar.
  for (const month of [july, june, last, empty]) expect(Object.keys(month)).not.toContain('said');
});

test('the first month is that of the first try, or this month', () => {
  expect(firstMonthOf([], NOW)).toBe(JULY);
  const attempts = [attempt('a', 'ok', at(7, 2)), attempt('a', 'ng', at(4, 30, 23, 59)), attempt('b', 'ok', at(5, 1))];
  expect(firstMonthOf(attempts, NOW)).toBe(JULY - 3);
  expect(firstMonthOf([attempt('a', 'ok', at(12, 31, 12, 0, 2025))], NOW)).toBe(monthIndex(new Date(2025, 11, 1)));
});

test('a day: its tries, and the phrases practised on it, said or not, each once, the last practised first', () => {
  const phrases = [
    { id: 'a', native: 'na', target: 'ta' },
    { id: 'b', native: 'nb', target: 'tb' },
    { id: 'c', native: 'nc', target: 'tc' },
    { id: 'd', native: 'nd', target: 'td' },
    { id: 'e', native: 'ne', target: 'te' },
  ];
  const attempts = [
    attempt('a', 'ok', at(7, 15, 9)),
    attempt('a', 'ok', at(7, 15, 14)),
    attempt('b', 'ok', at(7, 15, 11)),
    // c is said and then missed.
    attempt('c', 'ok', at(7, 15, 12)),
    attempt('c', 'ng', at(7, 15, 13)),
    // d is only missed, and is in the list too (R-30, #458); e is not given.
    attempt('d', 'ng', at(7, 15, 15)),
    attempt('x', 'ok', at(7, 15, 16)),
    // Another day.
    attempt('d', 'ok', at(7, 14, 23, 59)),
    attempt('d', 'ok', at(7, 16, 0, 0)),
  ];
  const day = dayOf({ attempts, phrases, date: '2026-07-15' });
  expect(day.tries).toBe(7);
  expect(day.phrases.map((p) => p.id)).toEqual(['d', 'a', 'c', 'b']);
  expect(day.phrases[0]).toEqual(phrases[3]);
  expect(dayOf({ attempts, phrases, date: '2026-07-20' })).toEqual({ tries: 0, phrases: [] });
  expect(dayOf({ attempts, phrases, date: '2026-07-14' }).phrases.map((p) => p.id)).toEqual(['d']);
});
