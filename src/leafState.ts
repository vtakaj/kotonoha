import type { AttemptResult } from './storage/types';

export type LeafState = 'pale' | 'turning' | 'turned';

export const LEAF_ORDER: Record<LeafState, number> = { pale: 0, turning: 1, turned: 2 };

export const LEAF_LABEL: Record<LeafState, string> = { pale: 'まだ', turning: 'もうちょい', turned: '言えた' };

const dayOf = (at: string) => {
  const d = new Date(at);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

type Results = { result: AttemptResult; at: string }[];

// The number of local calendar days in the latest run of 言えた (0 when the last result is a miss or there is none).
export function runDays(results: Results): number {
  const days = new Set<string>();
  for (let i = results.length - 1; i >= 0 && results[i].result === 'ok'; i--) days.add(dayOf(results[i].at));
  return days.size;
}

// A run of 言えた on 2 days or more anywhere in the results.
function everTurned(results: Results): boolean {
  let days = new Set<string>();
  for (const r of results) {
    if (r.result === 'ng') {
      days = new Set();
      continue;
    }
    days.add(dayOf(r.at));
    if (days.size >= 2) return true;
  }
  return false;
}

// `results` are the saved attempts of one phrase, oldest first.
export function leafState(results: Results): LeafState {
  const days = runDays(results);
  if (days === 0) return everTurned(results) ? 'turning' : 'pale';
  return days >= 2 ? 'turned' : 'turning';
}

// Days until a turned phrase comes again, by the days in its run of 言えた.
export function intervalDays(days: number): number {
  return days <= 2 ? 3 : days === 3 ? 7 : days === 4 ? 14 : 30;
}

const dayNumber = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);

export function isDue(results: Results, now?: Date): boolean {
  if (!now || results.length === 0) return true;
  const last = dayNumber(new Date(results[results.length - 1].at));
  return last + intervalDays(runDays(results)) <= dayNumber(now);
}
