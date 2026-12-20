import { dashboardOf } from './dashboard';

type Result = 'ok' | 'ng';
const at = (y: number, m: number, d: number, h = 12) => new Date(y, m, d, h).toISOString();
const attempt = (phraseId: string, result: Result, when: string) => ({ phraseId, result, at: when });
const empty = { phrases: [], attempts: [], patterns: [] };

// 2026-07-01 is a Wednesday; months are from 0.
const WED = new Date(2026, 6, 1, 12);

test('leaves', () => {
  const phrases = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  const attempts = [
    // a: ok on two days, turned
    attempt('a', 'ok', at(2026, 5, 20)),
    attempt('a', 'ok', at(2026, 5, 21)),
    // b: ok on one day, turning
    attempt('b', 'ok', at(2026, 5, 21)),
    // c: the last result is ng, pale
    attempt('c', 'ok', at(2026, 5, 20)),
    attempt('c', 'ng', at(2026, 5, 21)),
    // d: no attempt, pale
    // x: not in the given phrases; it is not counted
    attempt('x', 'ok', at(2026, 5, 20)),
    attempt('x', 'ok', at(2026, 5, 21)),
  ];
  const d = dashboardOf({ phrases, attempts, patterns: [], now: WED });
  expect(d.leaves).toEqual({ said: 1, almost: 1, notYet: 2 });
  expect(dashboardOf({ ...empty, now: WED }).leaves).toEqual({ said: 0, almost: 0, notYet: 0 });
});

test('a turned phrase that was missed counts as もうちょい', () => {
  const phrases = [{ id: 'a' }, { id: 'b' }];
  const attempts = [
    // a: turned, then missed: もうちょい
    attempt('a', 'ok', at(2026, 5, 20)),
    attempt('a', 'ok', at(2026, 5, 21)),
    attempt('a', 'ng', at(2026, 5, 22)),
    // b: said on one day, then missed: まだ
    attempt('b', 'ok', at(2026, 5, 21)),
    attempt('b', 'ng', at(2026, 5, 22)),
  ];
  expect(dashboardOf({ phrases, attempts, patterns: [], now: WED }).leaves).toEqual({ said: 0, almost: 1, notYet: 1 });
});

test('gain this week', () => {
  const phrases = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  const attempts = [
    // a: ok on Monday and Tuesday of this week; turned this week (counts)
    attempt('a', 'ok', at(2026, 5, 29)),
    attempt('a', 'ok', at(2026, 5, 30)),
    // b: ok the Thursday and Friday before this week (2026-06-25, 2026-06-26); turned before (does not count)
    attempt('b', 'ok', at(2026, 5, 25)),
    attempt('b', 'ok', at(2026, 5, 26)),
    // c: ok on the Sunday before (2026-06-28) and on Monday; turned on Monday (counts)
    attempt('c', 'ok', at(2026, 5, 28)),
    attempt('c', 'ok', at(2026, 5, 29)),
    // d: ok on the Saturday and Sunday before (2026-06-27, 2026-06-28); turned before (does not count)
    attempt('d', 'ok', at(2026, 5, 27)),
    attempt('d', 'ok', at(2026, 5, 28)),
  ];
  // The Monday of this week is 2026-06-29.
  const d = dashboardOf({ phrases, attempts, patterns: [], now: WED });
  expect(d.leaves.said).toBe(4);
  expect(d.gainThisWeek).toBe(2);
  expect(dashboardOf({ ...empty, now: WED }).gainThisWeek).toBe(0);
});

test('gain this week, a Sunday belongs to the week that began on the Monday before', () => {
  const sunday = new Date(2026, 6, 5, 23);
  const attempts = [attempt('a', 'ok', at(2026, 6, 4)), attempt('a', 'ok', at(2026, 6, 5, 9))];
  expect(dashboardOf({ phrases: [{ id: 'a' }], attempts, patterns: [], now: sunday }).gainThisWeek).toBe(1);
  const monday = new Date(2026, 6, 6, 0, 30);
  expect(dashboardOf({ phrases: [{ id: 'a' }], attempts, patterns: [], now: monday }).gainThisWeek).toBe(0);
});

test('today', () => {
  const attempts = [
    attempt('a', 'ok', at(2026, 6, 1, 0)),
    attempt('a', 'ng', at(2026, 6, 1, 9)),
    attempt('b', 'ok', at(2026, 6, 1, 18)),
    attempt('a', 'ok', at(2026, 5, 30, 23)),
    attempt('a', 'ok', at(2026, 6, 2, 1)),
  ];
  const d = dashboardOf({ phrases: [{ id: 'a' }], attempts, patterns: [], now: WED });
  expect(d.today).toEqual({ tries: 3, said: 2 });
  expect(dashboardOf({ ...empty, now: WED }).today).toEqual({ tries: 0, said: 0 });
});

test('streak', () => {
  // Days are given as the day of July; 0 is 30 June, -1 is 29 June. Today is 1 July.
  const run = (days: number[]) =>
    dashboardOf({ ...empty, attempts: days.map((n) => attempt('a', 'ng', at(2026, 6, n))), now: WED }).streak;
  // Three days up to today.
  expect(run([-1, 0, 1])).toEqual({ current: 3, longest: 3 });
  // The last is yesterday.
  expect(run([-2, -1, 0])).toEqual({ current: 3, longest: 3 });
  // The last is two days ago.
  expect(run([-2, -1])).toEqual({ current: 0, longest: 2 });
  expect(run([])).toEqual({ current: 0, longest: 0 });
  // Many attempts on one day count as one day.
  expect(run([1, 1, 1])).toEqual({ current: 1, longest: 1 });
  // A gap ends the run that counts now.
  expect(run([-4, -3, 0, 1])).toEqual({ current: 2, longest: 2 });
  // A run of 5 ten days ago.
  const old = dashboardOf({
    ...empty,
    attempts: [21, 22, 23, 24, 25].map((n) => attempt('a', 'ok', at(2026, 5, n))).concat([attempt('a', 'ok', at(2026, 6, 1))]),
    now: WED,
  }).streak;
  expect(old).toEqual({ current: 1, longest: 5 });
  // A run across a month end.
  expect(run([0, 1])).toEqual({ current: 2, longest: 2 });
});

test('four weeks', () => {
  const attempts = [
    attempt('a', 'ok', at(2026, 5, 8, 0)),
    attempt('a', 'ng', at(2026, 5, 8, 23)),
    attempt('a', 'ok', at(2026, 5, 30)),
    attempt('a', 'ok', at(2026, 6, 1, 8)),
    attempt('a', 'ok', at(2026, 6, 1, 9)),
    // Before the first day: not in the grid
    attempt('a', 'ok', at(2026, 5, 7)),
  ];
  const { days } = dashboardOf({ ...empty, attempts, now: WED });
  expect(days).toHaveLength(28);
  expect(days[0]).toEqual({ date: '2026-06-08', tries: 2, future: false });
  expect(days[27].date).toBe('2026-07-05');
  expect(days.filter((x) => x.future)).toHaveLength(4);
  expect(days.filter((x) => x.future).map((x) => x.date)).toEqual(['2026-07-02', '2026-07-03', '2026-07-04', '2026-07-05']);
  // Across the month end: 30 June then 1 July.
  const i = days.findIndex((x) => x.date === '2026-06-30');
  expect(days[i]).toEqual({ date: '2026-06-30', tries: 1, future: false });
  expect(days[i + 1]).toEqual({ date: '2026-07-01', tries: 2, future: false });
  expect(days.map((x) => x.date)).toEqual([...new Set(days.map((x) => x.date))]);
});

test('four weeks, a Monday and a Sunday', () => {
  const monday = dashboardOf({ ...empty, now: new Date(2026, 6, 6, 0, 5) }).days;
  expect(monday[0].date).toBe('2026-06-15');
  expect(monday[21].date).toBe('2026-07-06');
  expect(monday.filter((x) => x.future)).toHaveLength(6);
  const sunday = dashboardOf({ ...empty, now: new Date(2026, 6, 5, 23, 55) }).days;
  expect(sunday[0].date).toBe('2026-06-08');
  expect(sunday[27]).toEqual({ date: '2026-07-05', tries: 0, future: false });
  expect(sunday.filter((x) => x.future)).toHaveLength(0);
});

test('patterns', () => {
  const phrases = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const attempts = [
    attempt('a', 'ok', at(2026, 5, 20)),
    attempt('a', 'ok', at(2026, 5, 21)),
    attempt('b', 'ok', at(2026, 5, 21)),
  ];
  const patterns = [
    { chunkId: 'p1', phraseId: 'a' },
    { chunkId: 'p1', phraseId: 'b' },
    { chunkId: 'p2', phraseId: 'b' },
    { chunkId: 'p3', phraseId: 'c' },
    { chunkId: 'p3', phraseId: 'a' },
  ];
  expect(dashboardOf({ phrases, attempts, patterns, now: WED }).patterns).toEqual({ said: 2, total: 3 });
  expect(dashboardOf({ phrases, attempts, patterns: [], now: WED }).patterns).toEqual({ said: 0, total: 0 });
});
