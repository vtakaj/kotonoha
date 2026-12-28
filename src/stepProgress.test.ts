import { STEPS } from './paths';
import { sceneProgress, todayStep } from './stepProgress';

describe('the progress of a scene (spec 177)', () => {
  test('with no step practised a scene is 0 of 4, with every step listed in the order of STEPS, no count and no time (spec 177)', () => {
    const progress = sceneProgress('work', []);
    expect(progress.practised).toBe(0);
    expect(progress.total).toBe(4);
    expect(progress.steps.map((s) => s.step.id)).toEqual(['basic', 'widen', 'talk', 'use']);
    expect(progress.steps.map((s) => s.step)).toEqual(STEPS);
    expect(progress.steps.every((s) => s.count === 0 && s.lastAt === null)).toBe(true);
  });

  test('a scene counts its own steps practised; a record of another scene, of a step not in STEPS or with no count does not count (spec 177)', () => {
    const records = [
      { sceneId: 'work', stepId: 'use', count: 2, lastAt: '2026-12-03T09:00:00.000Z' },
      { sceneId: 'work', stepId: 'basic', count: 5, lastAt: '2026-12-04T09:00:00.000Z' },
      { sceneId: 'daily', stepId: 'widen', count: 1, lastAt: '2026-12-01T09:00:00.000Z' },
      { sceneId: 'work', stepId: 'other', count: 3, lastAt: '2026-12-01T09:00:00.000Z' },
      { sceneId: 'work', stepId: 'talk', count: 0, lastAt: '2026-12-01T09:00:00.000Z' },
    ];
    const work = sceneProgress('work', records);
    expect(work.practised).toBe(2);
    expect(work.total).toBe(4);
    expect(work.steps.map((s) => [s.step.id, s.count, s.lastAt])).toEqual([
      ['basic', 5, '2026-12-04T09:00:00.000Z'],
      ['widen', 0, null],
      ['talk', 0, null],
      ['use', 2, '2026-12-03T09:00:00.000Z'],
    ]);
    expect(sceneProgress('daily', records).practised).toBe(1);
  });
});

describe("today's step (spec 178)", () => {
  const at = (day: number) => `2026-12-${String(day).padStart(2, '0')}T09:00:00.000Z`;

  test("today's step is the first of 基本のひとこと, 表現を広げる and 会話で使う not yet practised in the scene; 実践 and other scenes do not count (spec 178)", () => {
    expect(todayStep('work', []).id).toBe('basic');
    const basic = [{ sceneId: 'work', stepId: 'basic', count: 1, lastAt: at(1) }];
    expect(todayStep('work', basic).id).toBe('widen');
    expect(todayStep('daily', basic).id).toBe('basic');
    const skipped = [...basic, { sceneId: 'work', stepId: 'talk', count: 2, lastAt: at(2) }, { sceneId: 'daily', stepId: 'widen', count: 1, lastAt: at(2) }];
    expect(todayStep('work', skipped).id).toBe('widen');
    const three = [...basic, { sceneId: 'work', stepId: 'widen', count: 1, lastAt: at(3) }, { sceneId: 'work', stepId: 'use', count: 0, lastAt: at(3) }];
    expect(todayStep('work', three).id).toBe('talk');
    expect(todayStep('work', [{ sceneId: 'work', stepId: 'use', count: 4, lastAt: at(4) }]).id).toBe('basic');
  });

  test('once the three are practised, today\'s step is the one practised longest ago, the first in STEPS at the same time (spec 178)', () => {
    const records = (basic: number, widen: number, talk: number) => [
      { sceneId: 'work', stepId: 'basic', count: 3, lastAt: at(basic) },
      { sceneId: 'work', stepId: 'widen', count: 1, lastAt: at(widen) },
      { sceneId: 'work', stepId: 'talk', count: 2, lastAt: at(talk) },
      { sceneId: 'work', stepId: 'use', count: 1, lastAt: at(1) },
    ];
    expect(todayStep('work', records(5, 3, 4)).id).toBe('widen');
    expect(todayStep('work', records(5, 6, 4)).id).toBe('talk');
    expect(todayStep('work', records(2, 6, 4)).id).toBe('basic');
    expect(todayStep('work', records(4, 4, 4)).id).toBe('basic');
    expect(todayStep('work', records(5, 4, 4)).id).toBe('widen');
  });
});
