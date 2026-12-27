import { CELEBRATIONS, celebrationMs, celebrationOf } from './celebrationSizes';

describe('the sizes of the praise at the end of a practice (spec 167)', () => {
  test('a plain end is light, finishing today’s amount adds fireworks and a milestone more; nothing with no mark saved; each is over within two seconds (spec 167)', () => {
    expect(celebrationOf({ practised: 0, todayDone: false, milestone: false })).toBeNull();
    expect(celebrationOf({ practised: 2, todayDone: false, milestone: false })).toBe('light');
    expect(celebrationOf({ practised: 2, todayDone: true, milestone: false })).toBe('today');
    expect(celebrationOf({ practised: 2, todayDone: true, milestone: true })).toBe('milestone');
    expect(celebrationOf({ practised: 2, todayDone: false, milestone: true })).toBe('milestone');
    const { light, today, milestone } = CELEBRATIONS;
    expect(light.sparks * light.waves).toBe(0);
    expect(light.icon).toBeLessThan(today.icon);
    expect(today.icon).toBeLessThan(milestone.icon);
    expect(today.sparks * today.waves).toBeLessThan(milestone.sparks * milestone.waves);
    expect(today.reach).toBeLessThan(milestone.reach);
    expect([celebrationMs('light'), celebrationMs('today'), celebrationMs('milestone')]).toEqual([780, 1300, 1750]);
  });
});
