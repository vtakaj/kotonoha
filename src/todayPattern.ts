import { leafState } from './leafState';
import { CHUNK_SET } from './phraseSets/chunkSet';
import type { Attempt, Phrase } from './storage/types';

export type TodayPattern = {
  chunkId: string;
  pattern: string;
  gloss: string;
  first: string;
  example: string;
  phrases: Phrase[];
};

// The first words of a pattern (spec 059): the words before the first `~`, or, for a pattern that starts with `~`,
// that `~` and the words up to the next one.
export function firstOf(pattern: string): string {
  const text = pattern.trim();
  const clean = (s: string) => s.trim().replace(/,$/, '').trim();
  if (text.startsWith('~')) return `~ ${clean(text.slice(1).split('~')[0])}...`;
  return `${clean(text.split('~')[0])}...`;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Whole days from 1970-01-01 to the local date of `now`, so it changes at local midnight.
const dayNumber = (now: Date) => Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / MS_PER_DAY);

const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function todayPattern({
  entries,
  attempts,
  now,
}: {
  entries: { chunkId: string; phrase: Phrase }[];
  attempts: Attempt[];
  now: Date;
}): TodayPattern | undefined {
  if (entries.length === 0) return undefined;
  const turned = (phraseId: string) =>
    leafState(
      attempts
        .filter((a) => a.phraseId === phraseId)
        .sort((a, b) => byText(a.at, b.at) || byText(a.id, b.id)),
    ) === 'turned';
  const candidates = CHUNK_SET.chunks.filter((c) => entries.some((e) => e.chunkId === c.id));
  if (candidates.length === 0) return undefined;
  const notYet = candidates.filter((c) => entries.some((e) => e.chunkId === c.id && !turned(e.phrase.id)));
  const pool = notYet.length > 0 ? notYet : candidates;
  const chunk = pool[dayNumber(now) % pool.length];
  return {
    chunkId: chunk.id,
    pattern: chunk.pattern,
    gloss: chunk.gloss,
    first: firstOf(chunk.pattern),
    example: chunk.phrases[0].native,
    phrases: entries.filter((e) => e.chunkId === chunk.id).map((e) => e.phrase),
  };
}
