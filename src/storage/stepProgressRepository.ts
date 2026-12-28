import type { Database } from './database';

// Spec 177 (#730): one row per step of a scene that has been practised. `count` is the number of practices of it that
// ended with at least one mark, `lastAt` the time the last of them ended (ISO, as the time of an attempt).
export type StepRecord = { sceneId: string; stepId: string; count: number; lastAt: string };

// Only the shape of an id is checked, as for the scene of the settings (spec 163): whether it is still a scene or a step
// of src/paths.ts is for the caller, so the storage does not import them.
const isId = (id: string) => /^[a-z][a-z-]*$/.test(id);

export function stepProgressRepository(db: Database) {
  return {
    async list(): Promise<StepRecord[]> {
      return db.getAllAsync<StepRecord>('SELECT sceneId, stepId, count, lastAt FROM step_progress ORDER BY sceneId, stepId', []);
    },
    // Called once when a practice of the step ends with at least one mark.
    async record(sceneId: string, stepId: string, at: Date = new Date()): Promise<StepRecord> {
      if (!isId(sceneId) || !isId(stepId)) throw new Error(`not a scene and step: ${String(sceneId)} ${String(stepId)}`);
      await db.runAsync(
        'INSERT INTO step_progress (sceneId, stepId, count, lastAt) VALUES (?, ?, 1, ?) ' +
          'ON CONFLICT (sceneId, stepId) DO UPDATE SET count = count + 1, lastAt = excluded.lastAt',
        [sceneId, stepId, at.toISOString()],
      );
      const rows = await db.getAllAsync<StepRecord>('SELECT sceneId, stepId, count, lastAt FROM step_progress WHERE sceneId = ? AND stepId = ?', [sceneId, stepId]);
      return rows[0];
    },
  };
}
