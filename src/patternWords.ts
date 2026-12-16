const wordsOf = (text: string) => text.trim().split(/\s+/).filter((w) => w !== '');

const normalise = (word: string) => word.toLowerCase().replace(/’/g, "'").replace(/[.,?!]+$/, '');

type Part = { words: string[]; gapBefore: number };

// Cut the pattern at each `~`; a piece with at least one word (after removing a `,` at either end) is a fixed part.
function fixedParts(pattern: string): { parts: Part[]; startsOpen: boolean; endsOpen: boolean } {
  const pieces = pattern.split('~');
  const parts: Part[] = [];
  let tildes = 0;
  pieces.forEach((piece, i) => {
    if (i > 0) tildes += 1;
    const words = wordsOf(piece.trim().replace(/^,+|,+$/g, '')).map(normalise);
    if (words.length === 0) return;
    parts.push({ words, gapBefore: tildes });
    tildes = 0;
  });
  return { parts, startsOpen: (parts[0]?.gapBefore ?? 0) > 0, endsOpen: tildes > 0 };
}

// The 0-based positions of the words of `target` that stand for the fixed parts of `pattern`,
// or undefined when `target` does not follow `pattern` (spec 034 rules 1 to 3).
export function patternWords(pattern: string, target: string): number[] | undefined {
  const { parts, startsOpen, endsOpen } = fixedParts(pattern);
  if (parts.length === 0) return undefined;
  const words = wordsOf(target).map(normalise);

  const place = (index: number, from: number): number[] | undefined => {
    const part = parts[index];
    const isLast = index === parts.length - 1;
    const minStart = index === 0 ? (startsOpen ? part.gapBefore : 0) : from + part.gapBefore;
    const maxStart = index === 0 && !startsOpen ? 0 : words.length - part.words.length;
    for (let pos = minStart; pos <= maxStart; pos++) {
      if (!part.words.every((w, i) => words[pos + i] === w)) continue;
      const end = pos + part.words.length;
      const positions = part.words.map((_, i) => pos + i);
      if (isLast) {
        if (endsOpen ? end < words.length : end === words.length) return positions;
        continue;
      }
      const rest = place(index + 1, end);
      if (rest) return [...positions, ...rest];
    }
    return undefined;
  };
  return place(0, 0);
}
