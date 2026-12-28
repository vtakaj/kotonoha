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
// Spec 153 (#631): the first-run notes. `onboarding` is 1 for an install that had no try when it was first decided, 0
// otherwise (an update); each note shown or answered once has a row of its own, so two saves never overwrite each other.
const ONBOARDING_KEY = 'onboarding';
const HINT_PREFIX = 'hintSeen.';
export const HINTS = ['practice-lines', 'said-bubble', 'tile-patterns', 'tile-say', 'tile-continue', 'tile-challenge'] as const;
export type HintName = (typeof HINTS)[number];
// Spec 163 (#604): the scene last chosen on 型をえらぶ, as its id; no row or an empty value is すべて. Whether the id is still
// a scene with patterns on is for the screen to decide.
const PATTERN_SCENE_KEY = 'patternScene';
// Spec 176 (#730): the scene of 今日の練習 the learner chose, as an id of PATH_SCENES (src/paths.ts). Like patternScene, only
// the shape of the id is checked here; currentScene falls back to the recommended scene for an id that is not a scene.
const PATH_SCENE_KEY = 'pathScene';
const isSceneId = (id: string) => /^[a-z][a-z-]*$/.test(id);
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
    // null until it is decided.
    async onboarding(): Promise<boolean | null> {
      const rows = await db.getAllAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [ONBOARDING_KEY]);
      const value = rows[0]?.value;
      return value === '1' ? true : value === '0' ? false : null;
    },
    async setOnboarding(on: boolean): Promise<void> {
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [ONBOARDING_KEY, on ? '1' : '0']);
    },
    async patternScene(): Promise<string | null> {
      const rows = await db.getAllAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [PATTERN_SCENE_KEY]);
      const value = rows[0]?.value ?? '';
      return isSceneId(value) ? value : null;
    },
    async setPatternScene(id: string | null): Promise<void> {
      if (id !== null && !isSceneId(id)) throw new Error(`unknown scene: ${id}`);
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [PATTERN_SCENE_KEY, id ?? '']);
    },
    async pathScene(): Promise<string | null> {
      const rows = await db.getAllAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [PATH_SCENE_KEY]);
      const value = rows[0]?.value ?? '';
      return isSceneId(value) ? value : null;
    },
    async setPathScene(id: string): Promise<void> {
      if (!isSceneId(id)) throw new Error(`unknown scene: ${id}`);
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [PATH_SCENE_KEY, id]);
    },
    async hintsSeen(): Promise<HintName[]> {
      const rows = await db.getAllAsync<{ key: string }>("SELECT key FROM settings WHERE key LIKE 'hintSeen.%' AND value = '1'", []);
      const keys = new Set(rows.map((r) => r.key));
      return HINTS.filter((name) => keys.has(HINT_PREFIX + name));
    },
    async setHintSeen(name: HintName): Promise<void> {
      if (!HINTS.includes(name)) throw new Error(`unknown hint: ${String(name)}`);
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [HINT_PREFIX + name, '1']);
    },
  };
}
