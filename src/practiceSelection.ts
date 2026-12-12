import { leafState } from './leafState';
import type { Attempt, Phrase } from './storage/types';

export const PRACTICE_SIZE = 10;

const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

// Groups, in the order they are practiced: never practiced, missed, turning, turned.
// Within a group the phrase registered (new) or practiced (others) longest ago comes first; the id breaks ties.
// Nothing here reads the clock or the order of the inputs, so the same phrases and results always give the same selection.
export function selectPractice(phrases: Phrase[], attempts: Attempt[]): Phrase[] {
  const byPhrase = new Map<string, Attempt[]>();
  for (const a of attempts) {
    const list = byPhrase.get(a.phraseId);
    if (list) list.push(a);
    else byPhrase.set(a.phraseId, [a]);
  }

  const ranked = phrases.map((phrase) => {
    const results = (byPhrase.get(phrase.id) ?? []).sort((a, b) => byText(a.at, b.at) || byText(a.id, b.id));
    if (results.length === 0) return { phrase, group: 0, time: phrase.createdAt };
    const last = results[results.length - 1];
    const state = leafState(results);
    const group = last.result === 'ng' ? 1 : state === 'turning' ? 2 : 3;
    return { phrase, group, time: last.at };
  });

  ranked.sort((a, b) => a.group - b.group || byText(a.time, b.time) || byText(a.phrase.id, b.phrase.id));
  return ranked.slice(0, PRACTICE_SIZE).map((r) => r.phrase);
}
