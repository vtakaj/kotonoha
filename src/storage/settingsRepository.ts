import type { Database } from './database';

export const DELAY_CHOICES = [3000, 5000, 7000, 9000] as const;
export const DEFAULT_DELAY_MS = 7000;
const KEY = 'answerDelayMs';
const FIRST_WORDS_KEY = 'firstWordsOnly';
// The daily notification (R-35): on or off, and its time as minutes after midnight, in steps of 30.
export const NOTICE_STEP_MINUTES = 30;
export const DEFAULT_NOTICE_MINUTES = 8 * 60;
const NOTICE_KEY = 'dailyNotice';
const NOTICE_TIME_KEY = 'noticeMinutes';
const isNoticeMinutes = (m: number) => Number.isInteger(m) && m >= 0 && m < 24 * 60 && m % NOTICE_STEP_MINUTES === 0;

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
    async dailyNotice(): Promise<boolean> {
      const rows = await db.getAllAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [NOTICE_KEY]);
      return rows[0]?.value === '1';
    },
    async setDailyNotice(on: boolean): Promise<void> {
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [NOTICE_KEY, on ? '1' : '0']);
    },
    async noticeMinutes(): Promise<number> {
      const rows = await db.getAllAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [NOTICE_TIME_KEY]);
      const value = rows[0]?.value ?? '';
      return /^[0-9]+$/.test(value) && isNoticeMinutes(Number(value)) ? Number(value) : DEFAULT_NOTICE_MINUTES;
    },
    async setNoticeMinutes(minutes: number): Promise<void> {
      if (!isNoticeMinutes(minutes)) throw new Error(`unknown notice time: ${String(minutes)}`);
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [NOTICE_TIME_KEY, String(minutes)]);
    },
  };
}
