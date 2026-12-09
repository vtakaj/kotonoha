import type { Database } from './database';
import type { Attempt, AttemptResult } from './types';
import { uuid } from './uuid';

export function attemptRepository(db: Database) {
  return {
    async add(phraseId: string, result: AttemptResult): Promise<Attempt> {
      if (result !== 'ok' && result !== 'ng') throw new Error(`unknown result: ${String(result)}`);
      const attempt: Attempt = { id: uuid(), phraseId, result, at: new Date().toISOString() };
      await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', [
        attempt.id,
        attempt.phraseId,
        attempt.result,
        attempt.at,
      ]);
      return attempt;
    },
    list(): Promise<Attempt[]> {
      return db.getAllAsync<Attempt>('SELECT id, phraseId, result, at FROM attempts ORDER BY at, rowid', []);
    },
  };
}
