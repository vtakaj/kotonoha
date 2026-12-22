import type { AttemptResult } from './storage/types';

type Tried = { phraseId: string; result: AttemptResult; at: string };

export type Dashboard = {
  today: { tries: number; said: number };
  streak: { current: number; longest: number };
  days: { date: string; tries: number; future: boolean }[];
  patterns: { total: number };
};

const pad = (n: number) => String(n).padStart(2, '0');
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// A whole number for a local calendar day, so that a run of days is a run of numbers whatever the clock changes do.
export const dayNumber = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);

// The figures of the home screen (spec 051). Days are local calendar days; a week starts on Monday at 0:00.
export function dashboardOf({
  attempts,
  patterns,
  now,
}: {
  attempts: Tried[];
  patterns: { chunkId: string }[];
  now: Date;
}): Dashboard {
  const sinceMonday = (now.getDay() + 6) % 7;
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - sinceMonday);

  const todayNumber = dayNumber(now);
  const triesOn = new Map<number, number>();
  const today = { tries: 0, said: 0 };
  for (const a of attempts) {
    const n = dayNumber(new Date(a.at));
    triesOn.set(n, (triesOn.get(n) ?? 0) + 1);
    if (n === todayNumber) {
      today.tries++;
      if (a.result === 'ok') today.said++;
    }
  }

  const numbers = [...triesOn.keys()].sort((x, y) => x - y);
  let longest = 0;
  let run = 0;
  for (let i = 0; i < numbers.length; i++) {
    run = i > 0 && numbers[i] === numbers[i - 1] + 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }
  let current = 0;
  for (let n = triesOn.has(todayNumber) ? todayNumber : todayNumber - 1; triesOn.has(n); n--) current++;

  const days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() - 21 + i);
    const n = dayNumber(d);
    return { date: dateKey(d), tries: triesOn.get(n) ?? 0, future: n > todayNumber };
  });

  const chunks = new Set(patterns.map((c) => c.chunkId));

  return {
    today,
    streak: { current, longest },
    days,
    patterns: { total: chunks.size },
  };
}
