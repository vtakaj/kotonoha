import { leafState } from './leafState';
import type { AttemptResult } from './storage/types';

type Tried = { phraseId: string; result: AttemptResult; at: string };

export type Dashboard = {
  leaves: { said: number; almost: number; notYet: number };
  gainThisWeek: number;
  today: { tries: number; said: number };
  streak: { current: number; longest: number };
  days: { date: string; tries: number; future: boolean }[];
  patterns: { said: number; total: number };
};

const pad = (n: number) => String(n).padStart(2, '0');
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// A whole number for a local calendar day, so that a run of days is a run of numbers whatever the clock changes do.
export const dayNumber = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);

// The figures of the home screen (spec 051). Days are local calendar days; a week starts on Monday at 0:00.
export function dashboardOf({
  phrases,
  attempts,
  patterns,
  now,
}: {
  phrases: { id: string }[];
  attempts: Tried[];
  patterns: { chunkId: string; phraseId: string }[];
  now: Date;
}): Dashboard {
  const sinceMonday = (now.getDay() + 6) % 7;
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - sinceMonday);

  const byPhrase = new Map<string, Tried[]>();
  for (const a of [...attempts].sort((x, y) => new Date(x.at).getTime() - new Date(y.at).getTime())) {
    const list = byPhrase.get(a.phraseId);
    if (list) list.push(a);
    else byPhrase.set(a.phraseId, [a]);
  }

  const leaves = { said: 0, almost: 0, notYet: 0 };
  let gainThisWeek = 0;
  const turned = new Set<string>();
  for (const p of phrases) {
    const own = byPhrase.get(p.id) ?? [];
    const state = leafState(own);
    if (state === 'turned') {
      leaves.said++;
      turned.add(p.id);
      if (leafState(own.filter((a) => new Date(a.at) < weekStart)) !== 'turned') gainThisWeek++;
    } else if (state === 'turning') leaves.almost++;
    else leaves.notYet++;
  }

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

  const chunks = new Set<string>();
  const saidChunks = new Set<string>();
  for (const c of patterns) {
    chunks.add(c.chunkId);
    if (turned.has(c.phraseId)) saidChunks.add(c.chunkId);
  }

  return {
    leaves,
    gainThisWeek,
    today,
    streak: { current, longest },
    days,
    patterns: { said: saidChunks.size, total: chunks.size },
  };
}
