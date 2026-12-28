import { STEPS } from './paths';
import { sceneProgress } from './stepProgress';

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
