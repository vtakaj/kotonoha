import { dateKey, dayNumber } from './dashboard';
import { monthIndex } from './calendarMonth';

type Tried = { phraseId: string; at: string; durationMs?: number };

// R-31: a card counts for at most one minute, so a card left open does not count as study.
export const CARD_CAP_MS = 60_000;

// What was studied in a period. `untimed` counts the tries saved before the time of a card was recorded.
export type Study = { ms: number; phrases: number; tries: number; untimed: number };

export const cardMs = (durationMs: number) => Math.min(Math.max(durationMs, 0), CARD_CAP_MS);

// The study of the tries for which `within` holds: the time summed card by card, and the phrases practised, each once.
export function studyOf(attempts: Tried[], within: (at: Date) => boolean): Study {
  let ms = 0;
  let tries = 0;
  let untimed = 0;
  const ids = new Set<string>();
  for (const a of attempts) {
    if (!within(new Date(a.at))) continue;
    tries++;
    ids.add(a.phraseId);
    if (a.durationMs === undefined || a.durationMs === null) untimed++;
    else ms += cardMs(a.durationMs);
  }
  return { ms, phrases: ids.size, tries, untimed };
}

// Home (R-31): the last 7 days are today and the six local calendar days before it.
export function lastSevenDays(attempts: Tried[], now: Date): Study {
  const today = dayNumber(now);
  return studyOf(attempts, (d) => {
    const n = dayNumber(d);
    return n > today - 7 && n <= today;
  });
}

export const studyOfDay = (attempts: Tried[], date: string) => studyOf(attempts, (d) => dateKey(d) === date);
export const studyOfMonth = (attempts: Tried[], index: number) => studyOf(attempts, (d) => monthIndex(d) === index);
export const studyOfYear = (attempts: Tried[], year: number) => studyOf(attempts, (d) => d.getFullYear() === year);

// The day of the first try with a time: the day the time of a card began to be recorded, as far as the tries show.
export function timedSince(attempts: Tried[]): string | null {
  let first: number | null = null;
  for (const a of attempts) {
    if (a.durationMs === undefined || a.durationMs === null) continue;
    const t = new Date(a.at).getTime();
    if (first === null || t < first) first = t;
  }
  return first === null ? null : dateKey(new Date(first));
}

// The study time as shown: whole minutes, rounded down, with hours from 60 minutes; under a minute is 1分未満.
export function minutesText(ms: number): string {
  if (ms <= 0) return '0分';
  if (ms < 60_000) return '1分未満';
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 60) return `${minutes}分`;
  const rest = minutes % 60;
  return rest === 0 ? `${Math.floor(minutes / 60)}時間` : `${Math.floor(minutes / 60)}時間${rest}分`;
}

// The time of a period as shown: a period whose every try has no time shows that, not 0分.
export const studyTimeText = (s: Study) => (s.tries > 0 && s.untimed === s.tries ? '記録なし' : minutesText(s.ms));
