import type { AttemptResult } from './storage/types';

export type LeafState = 'pale' | 'turning' | 'turned';

export const LEAF_ORDER: Record<LeafState, number> = { pale: 0, turning: 1, turned: 2 };

export const LEAF_LABEL: Record<LeafState, string> = { pale: '淡い', turning: '色づき始め', turned: '色づいた' };

const dayOf = (at: string) => {
  const d = new Date(at);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

// `results` are the saved attempts of one phrase, oldest first.
export function leafState(results: { result: AttemptResult; at: string }[]): LeafState {
  const days = new Set<string>();
  for (let i = results.length - 1; i >= 0 && results[i].result === 'ok'; i--) days.add(dayOf(results[i].at));
  if (days.size === 0) return 'pale';
  return days.size >= 2 ? 'turned' : 'turning';
}
