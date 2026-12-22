import { dateKey } from './dashboard';
import type { Attempt, Phrase } from './storage/types';
import { todayPattern } from './todayPattern';

// The daily notification (R-35). It is local: the next days are scheduled on the device, each with the chunk that
// 今日のひとこと目 will show that day, and the whole schedule is replaced whenever what it depends on changes.
// A week ahead, so that a few days without opening the app still get one a day; it stops after that.
export const NOTICE_DAYS = 7;

export type Notice = { at: Date; chunkId: string; body: string };

export const noticeTimeLabel = (minutes: number) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

// No notice on a day with any saved attempt, nor at a time already past. The chunk of a later day is the one
// todayPattern gives on that day with the attempts known now: practice changes them, and then this is planned again.
export function planNotices({
  entries,
  attempts,
  now,
  minutes,
}: {
  entries: { chunkId: string; phrase: Phrase }[];
  attempts: Attempt[];
  now: Date;
  minutes: number;
}): Notice[] {
  const practisedToday = attempts.some((a) => dateKey(new Date(a.at)) === dateKey(now));
  const notices: Notice[] = [];
  for (let day = practisedToday ? 1 : 0; day < NOTICE_DAYS; day++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, Math.floor(minutes / 60), minutes % 60);
    if (at.getTime() <= now.getTime()) continue;
    const chunk = todayPattern({ entries, attempts, now: at });
    if (!chunk) return [];
    notices.push({ at, chunkId: chunk.chunkId, body: chunk.pattern });
  }
  return notices;
}
