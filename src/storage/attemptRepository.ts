import type { Database } from './database';
import type { Attempt, AttemptResult } from './types';
import { uuid } from './uuid';

type Row = Omit<Attempt, 'durationMs'> & { durationMs: number | null };

export function attemptRepository(db: Database) {
  return {
    // `durationMs` is the time the card was shown before the mark (R-31); left out, the attempt has no time.
    async add(phraseId: string, result: AttemptResult, durationMs?: number): Promise<Attempt> {
      if (result !== 'ok' && result !== 'ng') throw new Error(`unknown result: ${String(result)}`);
      const time = durationMs !== undefined && Number.isFinite(durationMs) ? Math.max(0, Math.round(durationMs)) : null;
      const attempt: Attempt = { id: uuid(), phraseId, result, at: new Date().toISOString() };
      if (time !== null) attempt.durationMs = time;
      await db.runAsync('INSERT INTO attempts (id, phraseId, result, at, durationMs) VALUES (?, ?, ?, ?, ?)', [
        attempt.id,
        attempt.phraseId,
        attempt.result,
        attempt.at,
        time,
      ]);
      return attempt;
    },
    async list(): Promise<Attempt[]> {
      const rows = await db.getAllAsync<Row>('SELECT id, phraseId, result, at, durationMs FROM attempts ORDER BY at, rowid', []);
      // An attempt without time has no durationMs at all, so it reads as an attempt read before version 11 did.
      return rows.map(({ durationMs, ...rest }) => (durationMs === null ? rest : { ...rest, durationMs }));
    },
  };
}
