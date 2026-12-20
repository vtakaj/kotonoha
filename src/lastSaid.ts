import type { AttemptResult } from './storage/types';

type Said<P> = { phrase: P; at: string; label: string };

// A whole number for a local calendar day, so that counting days is not thrown off by clock changes.
const dayNumber = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);

// The phrase said most recently (spec 060): the latest `ok` attempt among `phrases`, with how long ago it was by local day.
export function lastSaid<P extends { id: string }>({
  phrases,
  attempts,
  now,
}: {
  phrases: P[];
  attempts: { phraseId: string; result: AttemptResult; at: string }[];
  now: Date;
}): Said<P> | undefined {
  const byId = new Map(phrases.map((p) => [p.id, p]));
  let best: { phrase: P; at: string; time: number } | undefined;
  for (const a of attempts) {
    const phrase = byId.get(a.phraseId);
    if (a.result !== 'ok' || !phrase) continue;
    const time = new Date(a.at).getTime();
    // `>=`: at equal times the one later in `attempts` wins.
    if (!best || time >= best.time) best = { phrase, at: a.at, time };
  }
  if (!best) return undefined;
  const ago = dayNumber(now) - dayNumber(new Date(best.time));
  const label = ago <= 0 ? '今日言えた' : ago === 1 ? '昨日言えた' : `${ago}日前に言えた`;
  return { phrase: best.phrase, at: best.at, label };
}
