import { splitWords } from './chunks';
import { patternWords } from './patternWords';

// The words are those of splitWords, so the count lines up with the words Practice shows.
const MAX_FIRST_WORDS = 3;

// How many words from the start of `target` are its first words (spec 052).
export function firstWordCount(target: string, pattern?: string): number {
  const words = splitWords(target);
  const n = words.length;
  const inPattern = pattern !== undefined && !pattern.trim().startsWith('~') ? patternWords(pattern, target) : undefined;
  if (inPattern) {
    let run = 0;
    while (inPattern[run] === run) run++;
    if (run > 0) return Math.min(run, n);
  }
  const head = words.slice(0, MAX_FIRST_WORDS);
  const comma = head.findIndex((w) => w.endsWith(','));
  return Math.min(comma >= 0 ? comma + 1 : head.length, n);
}
