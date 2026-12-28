import { HERO_LINES, heroMessage, type HeroKind } from './heroMessage';

// Local times; months from 1. The clock: Wednesday 1 July 2026, noon (the date of the home tests).
const at = (month: number, day: number, hour = 12) => new Date(2026, month - 1, day, hour).toISOString();
const NOW = new Date(2026, 6, 1, 12);
const tries = (result: 'ok' | 'ng', when: string, times = 1) => Array.from({ length: times }, () => ({ result, at: when }));
const allLines = (kind: HeroKind, days = 3) => HERO_LINES[kind].map((line) => line(days));

describe('the line of the day at the top of home (spec 173)', () => {
  test('it follows yesterday: no try before today is first, a break is おかえり, a missed day is encouraged, a run is praised with its days, one good day is steady', () => {
    expect(heroMessage([], NOW).kind).toBe('first');
    // Tries today only: still the first day.
    expect(heroMessage(tries('ok', at(7, 1, 9), 4), NOW).kind).toBe('first');
    // Practised two days ago, not yesterday.
    const back = heroMessage([...tries('ok', at(6, 29)), ...tries('ok', at(6, 28))], NOW);
    expect(back.kind).toBe('back');
    expect(back.text.startsWith('おかえりなさい。')).toBe(true);
    // Yesterday half missed (missed wins over a run).
    expect(heroMessage([...tries('ok', at(6, 29)), ...tries('ok', at(6, 30)), ...tries('ng', at(6, 30))], NOW).kind).toBe('missed');
    expect(heroMessage(tries('ng', at(6, 30), 3), NOW).kind).toBe('missed');
    // Yesterday mostly said, and the day before practised too: a run of 3 days (28 to 30 June).
    const streak = heroMessage([...tries('ok', at(6, 28)), ...tries('ng', at(6, 29)), ...tries('ok', at(6, 30), 2), ...tries('ng', at(6, 30))], NOW);
    expect(streak.kind).toBe('streak');
    expect(streak.text).toMatch(/^3日/);
    expect(allLines('streak')).toContain(streak.text);
    // Yesterday only (after a gap), mostly said.
    expect(heroMessage([...tries('ok', at(6, 20)), ...tries('ok', at(6, 30), 3), ...tries('ng', at(6, 30))], NOW).kind).toBe('steady');
  });

  test('the line stays the same all day whatever is practised today, and the next day can give another line of the same kind', () => {
    const before = [...tries('ok', at(6, 29)), ...tries('ok', at(6, 30))];
    const morning = heroMessage(before, new Date(2026, 6, 1, 0, 1));
    const night = heroMessage([...before, ...tries('ng', at(7, 1, 20), 10)], new Date(2026, 6, 1, 23, 59));
    expect(night).toEqual(morning);
    // Three days in a run of the same kind give the three lines of that kind, one each.
    const texts = [1, 2, 3].map((d) => heroMessage([], new Date(2026, 6, d, 12)).text);
    expect(new Set(texts).size).toBe(3);
    expect([...texts].sort()).toEqual([...allLines('first')].sort());
  });

  test('every line is a quiet word: no greeting of the hour, no exclamation, no score, and never empty', () => {
    for (const kind of Object.keys(HERO_LINES) as HeroKind[]) {
      expect(HERO_LINES[kind]).toHaveLength(3);
      for (const text of allLines(kind, 5)) {
        expect(text.length).toBeGreaterThan(0);
        expect(text.length).toBeLessThanOrEqual(24);
        expect(text).not.toMatch(/おはよう|こんにちは|こんばんは|[!！]|点|XP|正解率|%/);
      }
    }
    // おかえり only after a break, and no line of the other kinds speaks of a miss or a run.
    for (const kind of ['first', 'missed', 'streak', 'steady'] as HeroKind[]) for (const t of allLines(kind)) expect(t).not.toMatch(/おかえり/);
    for (const kind of ['first', 'back', 'steady'] as HeroKind[]) for (const t of allLines(kind)) expect(t).not.toMatch(/言えなかった|日続/);
  });
});
