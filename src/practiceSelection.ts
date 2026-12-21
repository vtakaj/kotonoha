import { isDue, leafState, type LeafState } from './leafState';
import { CHUNK_SET } from './phraseSets/chunkSet';
import { SCENE_QUESTIONS } from './sceneQuestions';
import type { Attempt, Phrase } from './storage/types';
import { firstOf } from './todayPattern';

export const PRACTICE_SIZE = 10;

const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

// Groups, in the order they are practiced: never practiced, missed, turning, turned and due, turned and not due.
// Within a group the phrase registered (new) or practiced (others) longest ago comes first; the id breaks ties.
// Nothing here reads the clock (only the `now` it is given) or the order of the inputs, so the same phrases and results
// always give the same selection. Without `now` every turned phrase is due.
type Ranked = { phrase: Phrase; group: number; time: string; state: LeafState };

function rank(phrases: Phrase[], attempts: Attempt[], now?: Date): Ranked[] {
  const byPhrase = new Map<string, Attempt[]>();
  for (const a of attempts) {
    const list = byPhrase.get(a.phraseId);
    if (list) list.push(a);
    else byPhrase.set(a.phraseId, [a]);
  }

  return phrases.map((phrase) => {
    const results = (byPhrase.get(phrase.id) ?? []).sort((a, b) => byText(a.at, b.at) || byText(a.id, b.id));
    if (results.length === 0) return { phrase, group: 0, time: phrase.createdAt, state: 'pale' as const };
    const last = results[results.length - 1];
    const state = leafState(results);
    const group = last.result === 'ng' ? 1 : state === 'turning' ? 2 : isDue(results, now) ? 3 : 4;
    return { phrase, group, time: last.at, state };
  });
}

export function selectPractice(phrases: Phrase[], attempts: Attempt[], now?: Date): Phrase[] {
  const ranked = rank(phrases, attempts, now);
  ranked.sort((a, b) => a.group - b.group || byText(a.time, b.time) || byText(a.phrase.id, b.phrase.id));
  return ranked.slice(0, PRACTICE_SIZE).map((r) => r.phrase);
}

// The phrases home counts as もうちょい (spec 072): the turning leaf (a turned phrase that was missed too), the last
// attempt oldest first.
export function selectAlmost(phrases: Phrase[], attempts: Attempt[]): Phrase[] {
  return rank(phrases, attempts)
    .filter((r) => r.state === 'turning')
    .sort((a, b) => byText(a.time, b.time) || byText(a.phrase.id, b.phrase.id))
    .slice(0, PRACTICE_SIZE)
    .map((r) => r.phrase);
}

export const PATTERN_PRACTICE_SIZE = 5;

export type PracticePattern = { chunkId: string; pattern: string; gloss: string; phrases: Phrase[] };

// A pattern takes the smallest group of its phrases and, within that group, the earliest time (rank of selectPractice).
// Ties go by the place in CHUNK_SET, so a new install starts with the first patterns; the order of the entries across
// patterns does not matter, and no clock is read.
// With `chunkIds` (a scene, spec 064) only the entries of those chunks are considered.
export function selectPatterns(
  allEntries: { chunkId: string; phrase: Phrase }[],
  attempts: Attempt[],
  chunkIds?: string[],
): PracticePattern[] {
  const entries = chunkIds ? allEntries.filter((e) => chunkIds.includes(e.chunkId)) : allEntries;
  const ranks = new Map(rank(entries.map((e) => e.phrase), attempts).map((r) => [r.phrase.id, r]));
  const chunks = CHUNK_SET.chunks.flatMap((chunk, place) => {
    const mine = entries.filter((e) => e.chunkId === chunk.id);
    if (mine.length === 0) return [];
    const own = mine.map((e) => ranks.get(e.phrase.id)!);
    const group = Math.min(...own.map((r) => r.group));
    const time = own.filter((r) => r.group === group).map((r) => r.time).reduce((a, b) => (byText(a, b) <= 0 ? a : b));
    return [{ place, group, time, chunk, phrases: mine.map((e) => e.phrase) }];
  });
  chunks.sort((a, b) => a.group - b.group || byText(a.time, b.time) || a.place - b.place);
  return chunks
    .slice(0, PATTERN_PRACTICE_SIZE)
    .map(({ chunk, phrases }) => ({ chunkId: chunk.id, pattern: chunk.pattern, gloss: chunk.gloss, phrases }));
}

export const CHALLENGE_SIZE = 5;

// The phrases of the 3-second challenge (spec 061): phrases whose leaf is not turned first, then the others, each group
// in the order of `entries`; one phrase per chunk.
export function selectChallenge(
  entries: { chunkId: string; phrase: Phrase }[],
  attempts: Attempt[],
): { phrase: Phrase; pattern: string }[] {
  const patternOf = new Map(CHUNK_SET.chunks.map((c) => [c.id, c.pattern]));
  const group = new Map(rank(entries.map((e) => e.phrase), attempts).map((r) => [r.phrase.id, r.group]));
  const known = entries.filter((e) => patternOf.has(e.chunkId));
  const turned = (e: { phrase: Phrase }) => (group.get(e.phrase.id)! >= 3 ? 1 : 0);
  // Array.prototype.sort is stable, so each group keeps the order of the entries.
  const ordered = [...known].sort((a, b) => turned(a) - turned(b));
  const seen = new Set<string>();
  const out: { phrase: Phrase; pattern: string }[] = [];
  for (const e of ordered) {
    if (seen.has(e.chunkId)) continue;
    seen.add(e.chunkId);
    out.push({ phrase: e.phrase, pattern: patternOf.get(e.chunkId)! });
    if (out.length === CHALLENGE_SIZE) break;
  }
  return out;
}

export const CONTINUE_SIZE = 10;

export type ContinueItem = { chunkId: string; opening: string; examples: string[] };

// The questions of 続きを言う (spec 099): one per chunk that has a phrase on, in a random order. A pattern that starts with
// ~ has no English to start from, so it is left out.
export function selectContinue(entries: { chunkId: string; phrase: Phrase }[], random: () => number = Math.random): ContinueItem[] {
  const on = new Set(entries.map((e) => e.chunkId));
  const items = CHUNK_SET.chunks
    .filter((c) => on.has(c.id) && !c.pattern.trim().startsWith('~'))
    .map((c) => ({ chunkId: c.id, opening: firstOf(c.pattern), examples: c.phrases.map((p) => p.target) }));
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.slice(0, CONTINUE_SIZE);
}

export const SCENE_SAY_SIZE = 10;

export type SceneSayItem = { sceneId: string; question: string; examples: string[] };

// The questions of 場面で言う (spec 101): one per question that has a chunk on, in a random order (Fisher-Yates). The
// examples are sentences of CHUNK_SET as they are: the first sentence of each of the first two chunks on, or both
// sentences of the only one.
export function selectSceneSay(entries: { chunkId: string; phrase: Phrase }[], random: () => number = Math.random): SceneSayItem[] {
  const on = new Set(entries.map((e) => e.chunkId));
  const items: SceneSayItem[] = [];
  for (const q of SCENE_QUESTIONS) {
    const chunks = q.chunkIds.filter((id) => on.has(id)).flatMap((id) => CHUNK_SET.chunks.filter((c) => c.id === id));
    if (chunks.length === 0) continue;
    const examples = chunks.length === 1 ? chunks[0].phrases.map((p) => p.target) : chunks.slice(0, 2).map((c) => c.phrases[0].target);
    items.push({ sceneId: q.sceneId, question: q.question, examples });
  }
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.slice(0, SCENE_SAY_SIZE);
}
