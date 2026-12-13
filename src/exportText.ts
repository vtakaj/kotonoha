import type { Pair } from './pastePairs';

const oneLine = (s: string) => s.replace(/[\t\r\n]+/g, ' ');

// One line for each phrase: native, one tab, target. The paste reader takes such a line whole (spec 020).
export function exportText(phrases: Pair[]): string {
  return phrases.map((p) => `${oneLine(p.native)}\t${oneLine(p.target)}\n`).join('');
}
