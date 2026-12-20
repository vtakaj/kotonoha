import type { Database } from './database';

export const DELAY_CHOICES = [3000, 5000, 7000, 9000] as const;
export const DEFAULT_DELAY_MS = 7000;
const KEY = 'answerDelayMs';
const FIRST_WORDS_KEY = 'firstWordsOnly';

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
    async firstWordsOnly(): Promise<boolean> {
      const rows = await db.getAllAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [FIRST_WORDS_KEY]);
      return rows[0]?.value === '1';
    },
    async setFirstWordsOnly(on: boolean): Promise<void> {
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [FIRST_WORDS_KEY, on ? '1' : '0']);
    },
  };
}
