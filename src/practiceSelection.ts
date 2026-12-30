import { isDue, leafState } from './leafState';
import { extensionCardOf } from './extensionCard';
import { CHUNK_SET, type ChunkSetChunk } from './phraseSets/chunkSet';
import { SCENE_QUESTIONS } from './sceneQuestions';
import type { Attempt, Phrase } from './storage/types';
import { firstOf } from './todayPattern';

export const PRACTICE_SIZE = 10;

const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

// Groups, in the order they are practiced: never practiced, missed, turning, turned and due, turned and not due.
// Within a group the phrase registered (new) or practiced (others) longest ago comes first; the id breaks ties.
// Nothing here reads the clock (only the `now` it is given) or the order of the inputs, so the same phrases and results
// always give the same selection. Without `now` every turned phrase is due.
type Ranked = { phrase: Phrase; group: number; time: string };

function rank(phrases: Phrase[], attempts: Attempt[], now?: Date): Ranked[] {
  const byPhrase = new Map<string, Attempt[]>();
  for (const a of attempts) {
    const list = byPhrase.get(a.phraseId);
    if (list) list.push(a);
    else byPhrase.set(a.phraseId, [a]);
  }

  return phrases.map((phrase) => {
    const results = (byPhrase.get(phrase.id) ?? []).sort((a, b) => byText(a.at, b.at) || byText(a.id, b.id));
    if (results.length === 0) return { phrase, group: 0, time: phrase.createdAt };
    const last = results[results.length - 1];
    const group = last.result === 'ng' ? 1 : leafState(results) === 'turning' ? 2 : isDue(results, now) ? 3 : 4;
    return { phrase, group, time: last.at };
  });
}

// `first` (R-33): the ids of the phrases of today's amount not yet tried today. They come before the others, in the
// same order among themselves; the rest fills the round as before. Without it the order is that of spec 083.
export function selectPractice(phrases: Phrase[], attempts: Attempt[], now?: Date, first: string[] = []): Phrase[] {
  const ranked = rank(phrases, attempts, now);
  const ahead = new Set(first);
  const place = (r: Ranked) => (ahead.has(r.phrase.id) ? 0 : 1);
  ranked.sort((a, b) => place(a) - place(b) || a.group - b.group || byText(a.time, b.time) || byText(a.phrase.id, b.phrase.id));
  return ranked.slice(0, PRACTICE_SIZE).map((r) => r.phrase);
}

export const TODAY_DUE_MAX = 20;
export const TODAY_NEW_MAX = 5;

export type TodayAmount = { phrases: Phrase[]; left: Phrase[] };

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Today's amount (R-33): the phrases due today, at most TODAY_DUE_MAX, and the phrases never tried, at most
// TODAY_NEW_MAX, both in the order of selectPractice. It is worked out from the tries saved before today (local
// midnight) only, so practising today does not change it; it changes on the next day, or when the phrases on change.
// Due is what selectPractice puts before the turned phrases not due: missed, turning, and turned and due (isDue).
// A phrase is done when it has a try today, 言えた or not; `left` are the phrases of the amount not done yet.
// `lead` (spec 125, decision 011, item 3): the ids of the sentences of today's pattern. They come first and are counted
// inside the TODAY_DUE_MAX + TODAY_NEW_MAX of the amount, so the amount never grows past it.
export function todayAmount(phrases: Phrase[], attempts: Attempt[], now: Date, lead: string[] = []): TodayAmount {
  const start = startOfDay(now).getTime();
  const before = attempts.filter((a) => new Date(a.at).getTime() < start);
  const ranked = rank(phrases, before, now);
  ranked.sort((a, b) => a.group - b.group || byText(a.time, b.time) || byText(a.phrase.id, b.phrase.id));
  const ahead = new Set(lead);
  const led = lead.flatMap((id) => phrases.filter((p) => p.id === id));
  const fresh = ranked.filter((r) => r.group === 0 && !ahead.has(r.phrase.id)).slice(0, TODAY_NEW_MAX);
  const due = ranked.filter((r) => r.group >= 1 && r.group <= 3 && !ahead.has(r.phrase.id)).slice(0, TODAY_DUE_MAX);
  const amount = [...led, ...[...fresh, ...due].map((r) => r.phrase)].slice(0, TODAY_DUE_MAX + TODAY_NEW_MAX);
  const triedToday = new Set(attempts.filter((a) => new Date(a.at).getTime() >= start).map((a) => a.phraseId));
  return { phrases: amount, left: amount.filter((p) => !triedToday.has(p.id)) };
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

// `model` (spec 206, #806): the extension of the pattern (spec 202), the finished sentence of a short core with one chunk
// after it, shown first when the examples are shown.
export type ContinueItem = { chunkId: string; opening: string; examples: string[]; model?: string };

// The question of 続きを言う for a chunk of the chunk set, on its screen and as a step of a ladder (spec 129).
export function continueItemOf(chunk: ChunkSetChunk): ContinueItem {
  return { chunkId: chunk.id, opening: firstOf(chunk.pattern), examples: chunk.phrases.map((p) => p.target), model: extensionCardOf(chunk.id)?.target };
}

// The questions of 続きを言う (spec 099): one per chunk that has a phrase on, in a random order. A pattern that starts with
// ~ has no English to start from, so it is left out.
export function selectContinue(entries: { chunkId: string; phrase: Phrase }[], random: () => number = Math.random): ContinueItem[] {
  const on = new Set(entries.map((e) => e.chunkId));
  const items = CHUNK_SET.chunks
    .filter((c) => on.has(c.id) && !c.pattern.trim().startsWith('~'))
    .map((c) => continueItemOf(c));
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
