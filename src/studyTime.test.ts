import {
  CARD_CAP_MS,
  cardMs,
  daysThisWeek,
  eachOfLastSevenDays,
  lastSevenDays,
  minutesText,
  studyOf,
  studyOfDay,
  studyOfMonth,
  studyOfYear,
  studyTimeText,
  timedSince,
} from './studyTime';
import { monthIndex } from './calendarMonth';

// A local time of 2026; months from 1.
const at = (month: number, day: number, hour = 12, minute = 0) => new Date(2026, month - 1, day, hour, minute).toISOString();
const tried = (phraseId: string, when: string, durationMs?: number) =>
  durationMs === undefined ? { phraseId, at: when } : { phraseId, at: when, durationMs };
const all = () => true;

describe('study time (R-31)', () => {
  test('a card counts for at most 60 seconds', () => {
    expect(CARD_CAP_MS).toBe(60_000);
    expect(cardMs(12_345)).toBe(12_345);
    expect(cardMs(60_000)).toBe(60_000);
    expect(cardMs(60_001)).toBe(60_000);
    expect(cardMs(3_600_000)).toBe(60_000);
    expect(cardMs(-5)).toBe(0);
    // Summed card by card: each card is cut before the sum, not the sum.
    const s = studyOf([tried('a', at(7, 1), 30_000), tried('b', at(7, 1), 90_000), tried('a', at(7, 1), 45_000)], all);
    expect(s.ms).toBe(30_000 + 60_000 + 45_000);
  });

  test('a try without time (NULL, saved before R-31) adds no time and is counted as untimed', () => {
    const s = studyOf([tried('a', at(7, 1)), tried('b', at(7, 1), 20_000), { phraseId: 'c', at: at(7, 1), durationMs: null as never }], all);
    expect(s).toEqual({ ms: 20_000, phrases: 3, tries: 3, untimed: 2 });
  });

  test('each phrase is counted once, whatever its tries and results', () => {
    const s = studyOf([tried('a', at(7, 1), 1000), tried('a', at(7, 1), 1000), tried('b', at(7, 1), 1000), tried('a', at(6, 30))], all);
    expect(s.phrases).toBe(2);
    expect(s.tries).toBe(4);
  });

  test('the last 7 days are today and the six local days before it', () => {
    const now = new Date(2026, 6, 7, 9);
    const attempts = [
      // 30 June 23:59: the seventh day before today, outside.
      tried('old', at(6, 30, 23, 59), 10_000),
      // 1 July 0:00: the sixth day before today, inside.
      tried('first', at(7, 1, 0, 0), 20_000),
      tried('today', at(7, 7, 8, 59), 30_000),
      // Later today than now still counts as today.
      tried('later', at(7, 7, 23, 0), 40_000),
      // Tomorrow is not in the last 7 days.
      tried('tomorrow', at(7, 8, 0, 0), 50_000),
    ];
    expect(lastSevenDays(attempts, now)).toEqual({ ms: 90_000, phrases: 3, tries: 3, untimed: 0 });
    // A day on: 1 July drops out.
    expect(lastSevenDays(attempts, new Date(2026, 6, 8, 0, 0)).phrases).toBe(3);
    expect(lastSevenDays(attempts, new Date(2026, 6, 8, 0, 0)).ms).toBe(30_000 + 40_000 + 50_000);
  });

  test('the bars of home: the study of each of the last 7 days, the oldest first and today last (spec 147)', () => {
    const now = new Date(2026, 6, 7, 9);
    const attempts = [
      tried('old', at(6, 30, 23, 59), 10_000),
      tried('a', at(7, 1, 0, 0), 20_000),
      tried('a', at(7, 1, 18), 90_000),
      tried('b', at(7, 4)),
      tried('c', at(7, 7, 23, 0), 40_000),
      tried('tomorrow', at(7, 8, 0, 0), 50_000),
    ];
    const days = eachOfLastSevenDays(attempts, now);
    expect(days).toHaveLength(7);
    expect(days.map((d) => d.ms)).toEqual([80_000, 0, 0, 0, 0, 0, 40_000]);
    expect(days.map((d) => d.tries)).toEqual([2, 0, 0, 1, 0, 0, 1]);
    // The days add up to the last 7 days of home.
    const week = lastSevenDays(attempts, now);
    expect(days.reduce((sum, d) => sum + d.ms, 0)).toBe(week.ms);
    expect(days.reduce((sum, d) => sum + d.tries, 0)).toBe(week.tries);
  });

  test('今週○日 counts the local days with a try from Monday to today, each once (spec 147)', () => {
    // Tuesday 7 July 2026: the week began on Monday 6 July.
    const now = new Date(2026, 6, 7, 9);
    const attempts = [
      // Sunday 5 July 23:59: last week.
      tried('a', at(7, 5, 23, 59)),
      tried('a', at(7, 6, 0, 0)),
      tried('b', at(7, 6, 22)),
      tried('c', at(7, 7, 23, 0), 1000),
      // Tomorrow does not count yet.
      tried('d', at(7, 8, 0, 0)),
    ];
    expect(daysThisWeek(attempts, now)).toBe(2);
    // On Monday only Monday counts; on Sunday the week still began on Monday 6 July.
    expect(daysThisWeek(attempts, new Date(2026, 6, 6, 8))).toBe(1);
    expect(daysThisWeek(attempts, new Date(2026, 6, 12, 23))).toBe(3);
    // The next Monday starts again from 0.
    expect(daysThisWeek(attempts, new Date(2026, 6, 13, 0, 0))).toBe(0);
    expect(daysThisWeek([], now)).toBe(0);
  });

  test('the calendar sums by day, month and year', () => {
    const attempts = [
      tried('a', at(6, 30), 61_000),
      tried('a', at(7, 1, 9), 30_000),
      tried('b', at(7, 1, 10), 15_000),
      tried('c', at(7, 20), 5_000),
      { phraseId: 'd', at: new Date(2025, 11, 31, 12).toISOString(), durationMs: 10_000 },
    ];
    expect(studyOfDay(attempts, '2026-07-01')).toEqual({ ms: 45_000, phrases: 2, tries: 2, untimed: 0 });
    expect(studyOfDay(attempts, '2026-07-02')).toEqual({ ms: 0, phrases: 0, tries: 0, untimed: 0 });
    expect(studyOfMonth(attempts, monthIndex(new Date(2026, 6, 1)))).toEqual({ ms: 50_000, phrases: 3, tries: 3, untimed: 0 });
    expect(studyOfMonth(attempts, monthIndex(new Date(2026, 5, 1)))).toEqual({ ms: 60_000, phrases: 1, tries: 1, untimed: 0 });
    expect(studyOfYear(attempts, 2026)).toEqual({ ms: 110_000, phrases: 3, tries: 4, untimed: 0 });
    expect(studyOfYear(attempts, 2025)).toEqual({ ms: 10_000, phrases: 1, tries: 1, untimed: 0 });
  });

  test('the time is shown in whole minutes, rounded down, with hours from 60 minutes', () => {
    expect(minutesText(0)).toBe('0分');
    expect(minutesText(1)).toBe('1分未満');
    expect(minutesText(59_999)).toBe('1分未満');
    expect(minutesText(60_000)).toBe('1分');
    expect(minutesText(119_999)).toBe('1分');
    expect(minutesText(59 * 60_000)).toBe('59分');
    expect(minutesText(60 * 60_000)).toBe('1時間');
    expect(minutesText(125 * 60_000)).toBe('2時間5分');
  });

  test('a period whose every try has no time shows 記録なし, not 0分; a period with no try shows 0分', () => {
    expect(studyTimeText({ ms: 0, phrases: 2, tries: 3, untimed: 3 })).toBe('記録なし');
    expect(studyTimeText({ ms: 0, phrases: 0, tries: 0, untimed: 0 })).toBe('0分');
    expect(studyTimeText({ ms: 120_000, phrases: 2, tries: 3, untimed: 1 })).toBe('2分');
  });

  test('the time is counted from the day of the first try with a time', () => {
    expect(timedSince([])).toBeNull();
    expect(timedSince([tried('a', at(6, 1))])).toBeNull();
    expect(timedSince([tried('a', at(6, 1)), tried('b', at(7, 3), 1000), tried('c', at(7, 2, 23), 0)])).toBe('2026-07-02');
  });
});
