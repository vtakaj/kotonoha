import type { Database } from './database';

export const DELAY_CHOICES = [1000, 2000, 3000, 5000] as const;
export const DEFAULT_DELAY_MS = 2000;
const KEY = 'answerDelayMs';

export function settingsRepository(db: Database) {
  return {
    async answerDelayMs(): Promise<number> {
      const rows = await db.getAllAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [KEY]);
      const found = DELAY_CHOICES.find((ms) => String(ms) === rows[0]?.value);
      return found ?? DEFAULT_DELAY_MS;
    },
    async setAnswerDelayMs(ms: number): Promise<void> {
      if (!DELAY_CHOICES.includes(ms as (typeof DELAY_CHOICES)[number])) throw new Error(`unknown delay: ${String(ms)}`);
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [KEY, String(ms)]);
    },
  };
}
