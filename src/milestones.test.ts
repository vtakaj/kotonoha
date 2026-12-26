import { MILESTONE_LINES, MILESTONE_PHRASES, MILESTONE_WEEK_DAYS, milestoneOf } from './milestones';

// Saturday 26 December 2026, 20:00 local; the week began on Monday the 21st.
const now = new Date(2026, 11, 26, 20, 0);
const at = (day: number, hour = 9) => new Date(2026, 11, day, hour, 0).toISOString();
const tries = (ids: string[], day: number, hour = 9) => ids.map((phraseId) => ({ phraseId, at: at(day, hour) }));
const ids = (n: number, from = 0) => Array.from({ length: n }, (_, i) => `p${from + i}`);

describe('milestones (spec 149)', () => {
  test('the first completion of today’s amount is a milestone when no try was saved before today (spec 149)', () => {
    expect(milestoneOf({ before: [], said: ['a', 'b'], todayDone: true, now })).toBe('first');
    // Tries earlier today do not matter; tries on an earlier day, a minute before midnight, do.
    expect(milestoneOf({ before: tries(['a'], 26, 0), said: ['b'], todayDone: true, now })).toBe('first');
    expect(milestoneOf({ before: [{ phraseId: 'a', at: new Date(2026, 11, 25, 23, 59).toISOString() }], said: ['b'], todayDone: true, now })).toBeNull();
    // Not done, no milestone of the first completion.
    expect(milestoneOf({ before: [], said: ['a'], todayDone: false, now })).toBeNull();
    expect(MILESTONE_LINES.first).toBe('はじめて、今日の分が終わった');
  });

  test('累計100フレーズ is reached in the practice that brings the phrases said to 100, each phrase counted once (spec 149)', () => {
    expect(MILESTONE_PHRASES).toBe(100);
    const before = [...tries(ids(99), 20), ...tries(ids(10), 26, 8)];
    // A phrase already said does not count again; a new one makes 100.
    expect(milestoneOf({ before, said: ['p0', 'p5'], todayDone: false, now })).toBeNull();
    expect(milestoneOf({ before, said: ['p0', 'p99'], todayDone: false, now })).toBe('phrases');
    // Past 100 at once counts too; already 100 before, not again.
    expect(milestoneOf({ before: tries(ids(98), 20), said: ids(5, 98), todayDone: false, now })).toBe('phrases');
    expect(milestoneOf({ before: tries(ids(100), 20), said: ['p100'], todayDone: true, now })).toBeNull();
    expect(MILESTONE_LINES.phrases).toBe('口に出したフレーズが100になった');
  });

  test('今週5日 is reached in the practice that makes today the fifth day with a try since Monday (spec 149)', () => {
    expect(MILESTONE_WEEK_DAYS).toBe(5);
    // Monday to Thursday, and Sunday the 20th (last week): today is the fifth day of this week.
    const fourDays = [...tries(['a'], 20), ...tries(['a'], 21), ...tries(['b'], 22), ...tries(['a'], 23), ...tries(['c'], 24)];
    expect(milestoneOf({ before: fourDays, said: ['a'], todayDone: false, now })).toBe('week');
    // Today already counted before this practice: not again.
    expect(milestoneOf({ before: [...fourDays, ...tries(['a'], 26, 8)], said: ['b'], todayDone: false, now })).toBeNull();
    // Three days before: today is the fourth.
    expect(milestoneOf({ before: fourDays.slice(0, 4), said: ['a'], todayDone: true, now })).toBeNull();
    // On Monday the week starts again: the days of last week do not count.
    const monday = new Date(2026, 11, 28, 9, 0);
    expect(milestoneOf({ before: fourDays, said: ['a'], todayDone: false, now: monday })).toBeNull();
    expect(MILESTONE_LINES.week).toBe('今週5日目');
  });

  test('one milestone at a time, the first completion before 100 phrases before 今週5日, and none when nothing was saved (spec 149)', () => {
    expect(milestoneOf({ before: [], said: ids(100), todayDone: true, now })).toBe('first');
    const fourDays = [21, 22, 23, 24].flatMap((day, i) => tries(ids(24, i * 24), day));
    expect(new Set(fourDays.map((t) => t.phraseId)).size).toBe(96);
    expect(milestoneOf({ before: fourDays, said: ids(4, 96), todayDone: true, now })).toBe('phrases');
    expect(milestoneOf({ before: fourDays, said: ids(3, 96), todayDone: true, now })).toBe('week');
    expect(milestoneOf({ before: [], said: [], todayDone: true, now })).toBeNull();
    expect(milestoneOf({ before: fourDays, said: [], todayDone: false, now })).toBeNull();
  });
});
