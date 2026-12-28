import { createTestDatabase } from './testDatabase';
import { stepProgressRepository } from './stepProgressRepository';

describe('the steps practised (spec 177)', () => {
  test('a step practised for the first time gets one row with a count of 1 and its time; each later practice adds 1 and moves the time (spec 177)', async () => {
    const db = await createTestDatabase();
    const repo = stepProgressRepository(db);
    expect(await repo.list()).toEqual([]);
    const first = await repo.record('work', 'basic', new Date('2026-12-01T09:00:00.000Z'));
    expect(first).toEqual({ sceneId: 'work', stepId: 'basic', count: 1, lastAt: '2026-12-01T09:00:00.000Z' });
    await repo.record('work', 'basic', new Date('2026-12-02T09:00:00.000Z'));
    const third = await repo.record('work', 'basic', new Date('2026-12-05T21:30:00.000Z'));
    expect(third).toEqual({ sceneId: 'work', stepId: 'basic', count: 3, lastAt: '2026-12-05T21:30:00.000Z' });
    expect(await repo.list()).toEqual([third]);
    expect(await db.getAllAsync('SELECT COUNT(*) AS n FROM step_progress', [])).toEqual([{ n: 1 }]);
  });

  test('each scene and step is counted on its own, and the list is in the order of scene and step (spec 177)', async () => {
    const repo = stepProgressRepository(await createTestDatabase());
    const at = new Date('2026-12-01T09:00:00.000Z');
    await repo.record('work', 'widen', at);
    await repo.record('daily', 'basic', at);
    await repo.record('work', 'basic', at);
    await repo.record('work', 'widen', new Date('2026-12-03T09:00:00.000Z'));
    expect(await repo.list()).toEqual([
      { sceneId: 'daily', stepId: 'basic', count: 1, lastAt: '2026-12-01T09:00:00.000Z' },
      { sceneId: 'work', stepId: 'basic', count: 1, lastAt: '2026-12-01T09:00:00.000Z' },
      { sceneId: 'work', stepId: 'widen', count: 2, lastAt: '2026-12-03T09:00:00.000Z' },
    ]);
  });

  test('a scene or step that is not an id is refused and writes nothing (spec 177)', async () => {
    const repo = stepProgressRepository(await createTestDatabase());
    await expect(repo.record('', 'basic')).rejects.toThrow();
    await expect(repo.record('work', 'Basic')).rejects.toThrow();
    await expect(repo.record('work; DROP', 'basic')).rejects.toThrow();
    expect(await repo.list()).toEqual([]);
  });
});
