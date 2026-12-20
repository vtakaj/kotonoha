import { dateKey, dayNumber } from './dashboard';
import type { AttemptResult } from './storage/types';

type Tried = { phraseId: string; result: AttemptResult; at: string };

export type MonthDay = { date: string; number: number; tries: number; today: boolean; future: boolean };
export type Month = {
  year: number;
  month: number;
  weeks: (MonthDay | null)[][];
  tries: number;
  said: number;
};

// A month as one number, so that the month after is one more across the year too.
export const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();

// The month `index` of the calendar (spec 086). Days are local calendar days; a week starts on Monday.
export function monthOf({ attempts, index, now }: { attempts: Tried[]; index: number; now: Date }): Month {
  const year = Math.floor(index / 12);
  const monthFrom0 = index % 12;
  const length = new Date(year, monthFrom0 + 1, 0).getDate();
  const lead = (new Date(year, monthFrom0, 1).getDay() + 6) % 7;

  const triesOn = new Map<string, number>();
  const saidIds = new Set<string>();
  let tries = 0;
  for (const a of attempts) {
    const d = new Date(a.at);
    if (monthIndex(d) !== index) continue;
    tries++;
    const key = dateKey(d);
    triesOn.set(key, (triesOn.get(key) ?? 0) + 1);
    if (a.result === 'ok') saidIds.add(a.phraseId);
  }

  const todayKey = dateKey(now);
  const todayNumber = dayNumber(now);
  const cells: (MonthDay | null)[] = Array.from({ length: lead }, () => null);
  for (let n = 1; n <= length; n++) {
    const d = new Date(year, monthFrom0, n);
    const date = dateKey(d);
    cells.push({ date, number: n, tries: triesOn.get(date) ?? 0, today: date === todayKey, future: dayNumber(d) > todayNumber });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (MonthDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return { year, month: monthFrom0 + 1, weeks, tries, said: saidIds.size };
}

// The month of the first try, or this month when there is none.
export function firstMonthOf(attempts: Tried[], now: Date): number {
  let first: number | null = null;
  for (const a of attempts) {
    const t = new Date(a.at).getTime();
    if (first === null || t < first) first = t;
  }
  return monthIndex(first === null ? now : new Date(first));
}

// One day: its tries, and the phrases said on it (at least one ok), each once, the one last said first.
export function dayOf<P extends { id: string }>({
  attempts,
  phrases,
  date,
}: {
  attempts: Tried[];
  phrases: P[];
  date: string;
}): { tries: number; phrases: P[] } {
  let tries = 0;
  const lastOk = new Map<string, number>();
  for (const a of attempts) {
    const d = new Date(a.at);
    if (dateKey(d) !== date) continue;
    tries++;
    if (a.result === 'ok') lastOk.set(a.phraseId, Math.max(lastOk.get(a.phraseId) ?? -Infinity, d.getTime()));
  }
  const said = phrases.filter((p) => lastOk.has(p.id));
  said.sort((x, y) => lastOk.get(y.id)! - lastOk.get(x.id)!);
  return { tries, phrases: said };
}
