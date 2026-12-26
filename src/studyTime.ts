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

// Spec 147 (#608): the study of each of the last 7 days, the oldest first and today last, for the bars of home.
export function eachOfLastSevenDays(attempts: Tried[], now: Date): Study[] {
  const today = dayNumber(now);
  return Array.from({ length: 7 }, (_, i) => studyOf(attempts, (d) => dayNumber(d) === today - 6 + i));
}

// Spec 147 (#608): the days with a try in this week, which starts on Monday (local), up to today (今週○日).
export function daysThisWeek(attempts: { at: string }[], now: Date): number {
  const today = dayNumber(now);
  const monday = today - ((now.getDay() + 6) % 7);
  const days = new Set<number>();
  for (const a of attempts) {
    const n = dayNumber(new Date(a.at));
    if (n >= monday && n <= today) days.add(n);
  }
  return days.size;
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
